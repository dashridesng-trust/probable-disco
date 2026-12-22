import React, { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Card,
  Tag,
  Button,
  Space,
  Select,
  Typography,
  Pagination,
  Modal,
  Form,
  Input,
  InputNumber,
  Row,
  Col,
  Switch,
  Image,
  Divider,
  App,
} from 'antd';
import {
  EyeOutlined,
  EditOutlined,
  ReloadOutlined,
  CarOutlined,
  PlusOutlined,
  DeleteOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

const { Title, Text, Paragraph } = Typography;

export interface VehicleItem {
  _id: string;
  ownerUserId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | string;
  specs: {
    make: string;
    model: string;
    year: number;
    color?: string;
    transmission: string;
    fuelType: string;
    seats?: number;
    doors?: number;
    bodyType?: string;
  };
  pricing: {
    dailyRate: number; // in kobo
    securityDepositAmount?: number;
    securityDepositRequested?: boolean;
    currency: string;
  };
  policies?: {
    minRentalDays?: number;
    maxRentalDays?: number;
    fuelPolicy?: string;
  };
  description?: string;
  vin?: string;
  media?: Array<{
    url: string;
    publicId?: string;
    type: string;
    isPrimary?: boolean;
  }>;
  location: {
    publicApproximate: {
      neighborhood: string;
      city: string;
      state: string;
    };
  };
  plateNumber: string;
  listingStatus:
    | 'DRAFT'
    | 'PENDING_REVIEW'
    | 'PUBLISHED'
    | 'UNPUBLISHED'
    | 'SUSPENDED'
    | 'REJECTED';
  verificationStatus:
    | 'NOT_STARTED'
    | 'IN_PROGRESS'
    | 'PENDING'
    | 'APPROVED'
    | 'REJECTED'
    | 'RETRY_REQUIRED';
  createdAt: string;
}

export const VehicleListPage: React.FC = () => {
  const navigate = useNavigate();
  const { mode, tableDensity } = useRouticTheme();
  const { message } = App.useApp();
  const isLight = mode === 'light';

  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<VehicleItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [listingStatus, setListingStatus] = useState<string>('ALL');
  const [verificationStatus, setVerificationStatus] = useState<string>('ALL');
  const [editingVehicle, setEditingVehicle] = useState<VehicleItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm] = Form.useForm();

  const populateEditForm = useCallback(
    (vehicle: VehicleItem) => {
      editForm.setFieldsValue({
        make: vehicle.specs?.make,
        model: vehicle.specs?.model,
        year: vehicle.specs?.year,
        color: vehicle.specs?.color,
        transmission: vehicle.specs?.transmission,
        fuelType: vehicle.specs?.fuelType,
        bodyType: vehicle.specs?.bodyType,
        seats: vehicle.specs?.seats,
        doors: vehicle.specs?.doors,
        plateNumber: vehicle.plateNumber,
        vin: vehicle.vin,
        dailyRateNgn: vehicle.pricing?.dailyRate ? vehicle.pricing.dailyRate / 100 : undefined,
        minRentalDays: vehicle.policies?.minRentalDays,
        maxRentalDays: vehicle.policies?.maxRentalDays,
        fuelPolicy: vehicle.policies?.fuelPolicy,
        description: vehicle.description,
        media: Array.isArray(vehicle.media)
          ? vehicle.media.map((m) => ({
              url: m.url,
              publicId: m.publicId || '',
              type: m.type || 'OTHER',
              isPrimary: Boolean(m.isPrimary),
            }))
          : [],
      });
    },
    [editForm],
  );

  useEffect(() => {
    if (!editingVehicle) return;
    // Populate after Modal mounts so Form.List("media") receives initial rows reliably
    populateEditForm(editingVehicle);

    if (!editingVehicle.media?.length) {
      let cancelled = false;
      apiClient
        .get(`/verifications/vehicle/${editingVehicle._id}`)
        .then((res) => {
          if (cancelled) return;
          const docs = res.data?.data?.documents;
          if (!Array.isArray(docs)) return;
          const typeMap: Record<string, string> = {
            VEHICLE_EXTERIOR_FRONT: 'EXTERIOR_FRONT',
            VEHICLE_EXTERIOR_BACK: 'EXTERIOR_BACK',
            VEHICLE_EXTERIOR_LEFT: 'EXTERIOR_LEFT',
            VEHICLE_EXTERIOR_RIGHT: 'EXTERIOR_RIGHT',
            VEHICLE_INTERIOR_CABIN: 'INTERIOR_CABIN',
            VEHICLE_ODOMETER: 'ODOMETER',
          };
          const mappedMedia = docs
            .filter((d: any) => typeMap[d.type] && d.url)
            .map((d: any, idx: number) => ({
              url: d.url,
              publicId: d.publicId || '',
              type: typeMap[d.type],
              isPrimary: idx === 0,
            }));
          if (mappedMedia.length > 0) {
            editForm.setFieldValue('media', mappedMedia);
          }
        })
        .catch(() => {
          // Optional fallback — ignore if no verification case exists yet
        });
      return () => {
        cancelled = true;
      };
    }
  }, [editingVehicle, populateEditForm, editForm]);

  const openEditModal = (vehicle: VehicleItem) => {
    setEditingVehicle(vehicle);
  };

  const handleEditSubmit = async (values: any) => {
    if (!editingVehicle) return;
    setSavingEdit(true);
    try {
      const specs: Record<string, unknown> = {};
      if (values.make?.trim()) specs.make = values.make.trim();
      if (values.model?.trim()) specs.model = values.model.trim();
      if (values.year !== undefined && values.year !== null) specs.year = Number(values.year);
      if (values.color?.trim()) specs.color = values.color.trim();
      if (values.transmission) specs.transmission = values.transmission;
      if (values.fuelType) specs.fuelType = values.fuelType;
      if (values.bodyType) specs.bodyType = values.bodyType;
      if (values.seats !== undefined && values.seats !== null) specs.seats = Number(values.seats);
      if (values.doors !== undefined && values.doors !== null) specs.doors = Number(values.doors);

      const payload: Record<string, unknown> = {};
      if (Object.keys(specs).length > 0) payload.specs = specs;
      if (values.plateNumber?.trim()) payload.plateNumber = values.plateNumber.trim().toUpperCase();
      if (values.vin?.trim()) payload.vin = values.vin.trim().toUpperCase();
      if (values.description !== undefined) payload.description = values.description?.trim();

      if (values.dailyRateNgn !== undefined && values.dailyRateNgn !== null) {
        payload.pricing = {
          dailyRate: Math.round(Number(values.dailyRateNgn) * 100),
        };
      }

      const policies: Record<string, unknown> = {};
      if (values.minRentalDays !== undefined && values.minRentalDays !== null) {
        policies.minRentalDays = Number(values.minRentalDays);
      }
      if (values.maxRentalDays !== undefined && values.maxRentalDays !== null) {
        policies.maxRentalDays = Number(values.maxRentalDays);
      }
      if (values.fuelPolicy) policies.fuelPolicy = values.fuelPolicy;
      if (Object.keys(policies).length > 0) payload.policies = policies;

      if (Array.isArray(values.media)) {
        payload.media = values.media
          .filter((item: any) => item?.url?.trim() && item?.publicId?.trim())
          .map((item: any) => ({
            url: item.url.trim(),
            publicId: item.publicId.trim(),
            type: item.type || 'OTHER',
            isPrimary: Boolean(item.isPrimary),
          }));
      }

      const res = await apiClient.patch(`/vehicles/admin/${editingVehicle._id}`, payload);
      if (res.data?.success) {
        message.success('Vehicle listing updated successfully.');
        setEditingVehicle(null);
        editForm.resetFields();
        fetchVehicles();
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to update vehicle listing';
      message.error(errorMsg);
    } finally {
      setSavingEdit(false);
    }
  };

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        limit,
      };
      if (listingStatus !== 'ALL') {
        params['listingStatus'] = listingStatus;
      }
      if (verificationStatus !== 'ALL') {
        params['verificationStatus'] = verificationStatus;
      }

      const res = await apiClient.get('/vehicles/admin/queue', { params });
      if (res.data?.success) {
        const rows = res.data.vehicles ?? res.data.data ?? [];
        setData(Array.isArray(rows) ? rows : []);
        setTotal(res.data.total ?? rows.length ?? 0);
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to load vehicles queue';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [page, limit, listingStatus, verificationStatus, message]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  const getListingStatusTag = (status: VehicleItem['listingStatus']) => {
    switch (status) {
      case 'PUBLISHED':
        return (
          <Tag
            style={{
              backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              border: 'none',
              fontWeight: 600,
            }}
          >
            PUBLISHED
          </Tag>
        );
      case 'PENDING_REVIEW':
        return (
          <Tag
            style={{
              backgroundColor: ROUTIC_COLORS.GOLDEN_AMBER,
              color: ROUTIC_COLORS.CHARCOAL_INK,
              border: 'none',
              fontWeight: 600,
            }}
          >
            PENDING REVIEW
          </Tag>
        );
      case 'SUSPENDED':
      case 'REJECTED':
        return (
          <Tag
            style={{
              backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              border: 'none',
              fontWeight: 600,
            }}
          >
            {status}
          </Tag>
        );
      default:
        return (
          <Tag
            style={{
              backgroundColor: ROUTIC_COLORS.CREAM_SURFACE,
              color: ROUTIC_COLORS.SLATE_GRAY,
              border: `1px solid ${ROUTIC_COLORS.WARM_STONE}`,
            }}
          >
            {status}
          </Tag>
        );
    }
  };

  const columns = [
    {
      title: 'Vehicle',
      key: 'vehicle',
      render: (_: unknown, r: VehicleItem) => (
        <div>
          <Space>
            <CarOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
            <Text strong style={{ color: primaryInk }}>
              {r.specs?.year} {r.specs?.make} {r.specs?.model}
            </Text>
          </Space>
          <div style={{ fontSize: 12, color: secondaryInk, marginTop: 2 }}>
            Plate: <Text code>{r.plateNumber || 'N/A'}</Text> — {r.specs?.transmission}
          </div>
        </div>
      ),
    },
    {
      title: 'Location',
      key: 'location',
      render: (_: unknown, r: VehicleItem) => (
        <Text style={{ color: secondaryInk }}>
          {r.location?.publicApproximate?.city}, {r.location?.publicApproximate?.state}
        </Text>
      ),
    },
    {
      title: 'Daily Rate',
      key: 'pricing',
      render: (_: unknown, r: VehicleItem) => {
        const rateNgn = (r.pricing?.dailyRate || 0) / 100;
        return (
          <Text strong className="routic-numeral" style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }}>
            ₦{rateNgn.toLocaleString()}
          </Text>
        );
      },
    },
    {
      title: 'Listing Status',
      dataIndex: 'listingStatus',
      key: 'listingStatus',
      render: (st: VehicleItem['listingStatus']) => getListingStatusTag(st),
    },
    {
      title: 'Verification',
      dataIndex: 'verificationStatus',
      key: 'verificationStatus',
      render: (st: VehicleItem['verificationStatus']) => (
        <Tag
          style={{
            backgroundColor:
              st === 'APPROVED'
                ? ROUTIC_COLORS.PALE_LAVENDER
                : isLight
                ? ROUTIC_COLORS.CREAM_SURFACE
                : ROUTIC_COLORS.MIDNIGHT_BLUE,
            color:
              st === 'APPROVED'
                ? ROUTIC_COLORS.DEEP_NAVY
                : secondaryInk,
            border: 'none',
            fontWeight: 600,
          }}
        >
          {st}
        </Tag>
      ),
    },
    {
      title: 'Submitted',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => (
        <Text className="routic-numeral" style={{ color: secondaryInk }}>
          {dayjs(date).format('YYYY-MM-DD')}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right' as const,
      render: (_: unknown, record: VehicleItem) => (
        <Space size={8} wrap={false}>
          <Button
            type="default"
            size="small"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.DEEP_NAVY : ROUTIC_COLORS.ROYAL_NAVY,
              backgroundColor: isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.MIDNIGHT_BLUE,
              color: isLight ? ROUTIC_COLORS.DEEP_NAVY : ROUTIC_COLORS.WARM_PARCHMENT,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            Edit
          </Button>
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/vehicles/${record._id}`, { state: { vehicle: record } })}
            style={{
              backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            Inspect Listing
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 1360, margin: '0 auto' }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          marginBottom: 24,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <span
            className="routic-eyebrow"
            style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, marginBottom: 6 }}
          >
            Phase 3 Active — Fleet Governance
          </span>
          <Title
            level={2}
            style={{
              margin: '0 0 6px 0',
              color: primaryInk,
            }}
          >
            Vehicle Supply &amp; Listings Queue
          </Title>
          <Paragraph
            className="routic-prose"
            style={{
              color: secondaryInk,
              fontSize: 14,
              margin: 0,
            }}
          >
            Review vehicle specifications, exterior and interior inspection media, daily
            tariffs, and security deposit allocations.
          </Paragraph>
        </div>

        <Space direction="horizontal" size={12}>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchVehicles()}
            loading={loading}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Refresh Queue
          </Button>
        </Space>
      </div>

      <Card
        variant="outlined"
        style={{
          borderRadius: 12,
          backgroundColor: cardSurface,
          borderColor: cardBorder,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 18,
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <Space direction="horizontal" size={16} wrap>
            <Select
              value={listingStatus}
              onChange={(val) => {
                setListingStatus(val);
                setPage(1);
              }}
              style={{ width: 195 }}
              options={[
                { label: 'All Listing Statuses', value: 'ALL' },
                { label: 'Pending Review', value: 'PENDING_REVIEW' },
                { label: 'Published', value: 'PUBLISHED' },
                { label: 'Unpublished', value: 'UNPUBLISHED' },
                { label: 'Suspended', value: 'SUSPENDED' },
                { label: 'Draft', value: 'DRAFT' },
              ]}
            />

            <Select
              value={verificationStatus}
              onChange={(val) => {
                setVerificationStatus(val);
                setPage(1);
              }}
              style={{ width: 195 }}
              options={[
                { label: 'All Verifications', value: 'ALL' },
                { label: 'Approved', value: 'APPROVED' },
                { label: 'Pending', value: 'PENDING' },
                { label: 'Rejected', value: 'REJECTED' },
              ]}
            />
          </Space>

          <Text className="routic-numeral" style={{ color: secondaryInk, fontSize: 13 }}>
            Total: <Text strong style={{ color: primaryInk }}>{total}</Text> vehicles
          </Text>
        </div>

        <Table
          rowKey="_id"
          size={tableDensity}
          columns={columns}
          dataSource={data}
          loading={loading}
          pagination={false}
          scroll={{ x: 'max-content' }}
          locale={{
            emptyText: (
              <div style={{ padding: '40px 0', textAlign: 'center' }}>
                <CarOutlined
                  style={{ fontSize: 38, color: ROUTIC_COLORS.MUTED_BLUE_GRAY, marginBottom: 12 }}
                />
                <br />
                <Text className="routic-serif-italic" style={{ color: secondaryInk, fontSize: 15 }}>
                  No vehicles found matching the current filters.
                </Text>
              </div>
            ),
          }}
        />

        <div style={{ marginTop: 18, display: 'flex', justifyContent: 'flex-end' }}>
          <Pagination
            current={page}
            pageSize={limit}
            total={total}
            showSizeChanger
            pageSizeOptions={['10', '20', '50']}
            onChange={(p, l) => {
              setPage(p);
              setLimit(l);
            }}
          />
        </div>
      </Card>

      {/* Admin Edit Vehicle Modal */}
      <Modal
        title={
          editingVehicle
            ? `Edit Vehicle — ${editingVehicle.specs?.year} ${editingVehicle.specs?.make} ${editingVehicle.specs?.model}`
            : 'Edit Vehicle'
        }
        open={Boolean(editingVehicle)}
        onCancel={() => {
          setEditingVehicle(null);
          editForm.resetFields();
        }}
        footer={null}
        width={680}
        destroyOnHidden
      >
        <Form form={editForm} layout="vertical" onFinish={handleEditSubmit}>
          <Row gutter={12}>
            <Col xs={24} sm={8}>
              <Form.Item name="make" label="Make" rules={[{ required: true, message: 'Make is required' }]}>
                <Input placeholder="Toyota" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="model" label="Model" rules={[{ required: true, message: 'Model is required' }]}>
                <Input placeholder="Camry" />
              </Form.Item>
            </Col>
            <Col xs={12} sm={4}>
              <Form.Item name="year" label="Year" rules={[{ required: true, message: 'Required' }]}>
                <InputNumber style={{ width: '100%' }} min={1990} max={2035} />
              </Form.Item>
            </Col>
            <Col xs={12} sm={4}>
              <Form.Item name="color" label="Color">
                <Input placeholder="Black" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={8}>
              <Form.Item name="plateNumber" label="Plate Number" rules={[{ required: true, message: 'Required' }]}>
                <Input placeholder="ABC-123XY" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="vin" label="VIN">
                <Input placeholder="Vehicle Identification Number" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={8}>
              <Form.Item name="dailyRateNgn" label="Daily Rate (NGN)" rules={[{ required: true, message: 'Required' }]}>
                <InputNumber
                  style={{ width: '100%' }}
                  min={1}
                  formatter={(value) => `₦ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => (value ? Number(value.replace(/₦\s?|(,*)/g, '')) : 0) as any}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={12} sm={6}>
              <Form.Item name="transmission" label="Transmission">
                <Select
                  options={[
                    { label: 'Automatic', value: 'AUTOMATIC' },
                    { label: 'Manual', value: 'MANUAL' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={6}>
              <Form.Item name="fuelType" label="Fuel Type">
                <Select
                  options={[
                    { label: 'Petrol', value: 'PETROL' },
                    { label: 'Diesel', value: 'DIESEL' },
                    { label: 'Hybrid', value: 'HYBRID' },
                    { label: 'Electric', value: 'ELECTRIC' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={6}>
              <Form.Item name="bodyType" label="Body Type">
                <Select
                  options={[
                    { label: 'Sedan', value: 'SEDAN' },
                    { label: 'SUV', value: 'SUV' },
                    { label: 'Hatchback', value: 'HATCHBACK' },
                    { label: 'Truck', value: 'TRUCK' },
                    { label: 'Van', value: 'VAN' },
                    { label: 'Coupe', value: 'COUPE' },
                    { label: 'Convertible', value: 'CONVERTIBLE' },
                    { label: 'Wagon', value: 'WAGON' },
                  ]}
                />
              </Form.Item>
            </Col>
            <Col xs={12} sm={6}>
              <Form.Item name="fuelPolicy" label="Fuel Policy">
                <Select
                  options={[
                    { label: 'Same to Same', value: 'SAME_TO_SAME' },
                    { label: 'Full to Full', value: 'FULL_TO_FULL' },
                  ]}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={12} sm={6}>
              <Form.Item name="seats" label="Seats">
                <InputNumber style={{ width: '100%' }} min={1} max={30} />
              </Form.Item>
            </Col>
            <Col xs={12} sm={6}>
              <Form.Item name="doors" label="Doors">
                <InputNumber style={{ width: '100%' }} min={2} max={6} />
              </Form.Item>
            </Col>
            <Col xs={12} sm={6}>
              <Form.Item name="minRentalDays" label="Min Rental Days">
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
            <Col xs={12} sm={6}>
              <Form.Item name="maxRentalDays" label="Max Rental Days">
                <InputNumber style={{ width: '100%' }} min={1} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="description" label="Listing Description">
            <Input.TextArea rows={3} placeholder="Vehicle description..." />
          </Form.Item>

          <Divider orientation="left" plain>
            Vehicle Media Photos
          </Divider>

          <Form.List name="media">
            {(fields, { add, remove }) => (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 16 }}>
                {fields.map(({ key, name, ...restField }) => (
                  <Card
                    key={key}
                    size="small"
                    variant="outlined"
                    style={{
                      borderRadius: 10,
                      backgroundColor: isLight
                        ? ROUTIC_COLORS.CREAM_SURFACE
                        : ROUTIC_COLORS.MIDNIGHT_BLUE,
                      borderColor: cardBorder,
                    }}
                  >
                    <Row gutter={[10, 10]} align="middle">
                      <Col xs={24} sm={5}>
                        <Form.Item
                          noStyle
                          shouldUpdate={(prev, cur) =>
                            prev?.media?.[name]?.url !== cur?.media?.[name]?.url ||
                            prev?.media?.[name]?.type !== cur?.media?.[name]?.type
                          }
                        >
                          {({ getFieldValue }) => {
                            const url = getFieldValue(['media', name, 'url']);
                            const mediaType = getFieldValue(['media', name, 'type']);
                            if (!url) {
                              return (
                                <div
                                  style={{
                                    width: 84,
                                    height: 58,
                                    borderRadius: 6,
                                    border: `1px dashed ${cardBorder}`,
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: 11,
                                    color: secondaryInk,
                                  }}
                                >
                                  No Preview
                                </div>
                              );
                            }
                            if (mediaType === 'WALKAROUND_VIDEO') {
                              return (
                                <video
                                  src={url}
                                  controls
                                  style={{
                                    width: 84,
                                    height: 58,
                                    objectFit: 'cover',
                                    borderRadius: 6,
                                    border: `1px solid ${cardBorder}`,
                                  }}
                                />
                              );
                            }
                            return (
                              <Image
                                src={url}
                                alt="Vehicle media"
                                width={84}
                                height={58}
                                style={{
                                  objectFit: 'cover',
                                  borderRadius: 6,
                                  border: `1px solid ${cardBorder}`,
                                }}
                              />
                            );
                          }}
                        </Form.Item>
                      </Col>

                      <Col xs={24} sm={19}>
                        <Row gutter={[8, 8]}>
                          <Col xs={24} sm={10}>
                            <Form.Item
                              {...restField}
                              name={[name, 'type']}
                              label="Angle / Type"
                              rules={[{ required: true, message: 'Type required' }]}
                              style={{ marginBottom: 4 }}
                            >
                              <Select
                                size="small"
                                options={[
                                  { label: 'Exterior Front', value: 'EXTERIOR_FRONT' },
                                  { label: 'Exterior Back', value: 'EXTERIOR_BACK' },
                                  { label: 'Interior Cabin', value: 'INTERIOR_CABIN' },
                                  { label: 'Interior 2', value: 'INTERIOR_2' },
                                  { label: 'Interior 3', value: 'INTERIOR_3' },
                                  { label: 'Odometer', value: 'ODOMETER' },
                                  { label: 'Walkaround Video', value: 'WALKAROUND_VIDEO' },
                                  { label: 'Other', value: 'OTHER' },
                                ]}
                              />
                            </Form.Item>
                          </Col>
                          <Col xs={12} sm={8}>
                            <Form.Item
                              {...restField}
                              name={[name, 'isPrimary']}
                              label="Primary"
                              valuePropName="checked"
                              style={{ marginBottom: 4 }}
                            >
                              <Switch size="small" />
                            </Form.Item>
                          </Col>
                          <Col xs={12} sm={6} style={{ textAlign: 'right', paddingTop: 22 }}>
                            <Button
                              danger
                              size="small"
                              icon={<DeleteOutlined />}
                              onClick={() => remove(name)}
                            >
                              Remove
                            </Button>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item
                              {...restField}
                              name={[name, 'url']}
                              label="Image URL"
                              rules={[{ required: true, message: 'Image URL required' }]}
                              style={{ marginBottom: 0 }}
                            >
                              <Input size="small" placeholder="https://res.cloudinary.com/..." />
                            </Form.Item>
                          </Col>
                          <Col xs={24} sm={12}>
                            <Form.Item
                              {...restField}
                              name={[name, 'publicId']}
                              label="Cloudinary Public ID"
                              rules={[{ required: true, message: 'Public ID required' }]}
                              style={{ marginBottom: 0 }}
                            >
                              <Input size="small" placeholder="routic/vehicles/..." />
                            </Form.Item>
                          </Col>
                        </Row>
                      </Col>
                    </Row>
                  </Card>
                ))}

                <Button
                  type="dashed"
                  icon={<PlusOutlined />}
                  onClick={() =>
                    add({
                      type: 'OTHER',
                      url: '',
                      publicId: '',
                      isPrimary: false,
                    })
                  }
                  block
                >
                  Add Vehicle Photo
                </Button>
              </div>
            )}
          </Form.List>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 12 }}>
            <Button
              onClick={() => {
                setEditingVehicle(null);
                editForm.resetFields();
              }}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={savingEdit}
              style={{
                backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                color: ROUTIC_COLORS.WARM_PARCHMENT,
                fontWeight: 600,
              }}
            >
              Save Changes
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
