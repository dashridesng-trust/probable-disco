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
  App,
  Grid,
} from 'antd';
import {
  EyeOutlined,
  ReloadOutlined,
  CarOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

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
    transmission: string;
    fuelType: string;
  };
  pricing: {
    dailyRate: number; // in kobo
    securityDepositAmount?: number;
    securityDepositRequested?: boolean;
    currency: string;
  };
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
  const screens = useBreakpoint();
  const isMobile = screens.sm === false;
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
          <Text
            strong
            className="routic-numeral"
            style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, whiteSpace: 'nowrap' }}
          >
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
        <Text className="routic-numeral" style={{ color: secondaryInk, whiteSpace: 'nowrap' }}>
          {dayjs(date).format('YYYY-MM-DD')}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right' as const,
      render: (_: unknown, record: VehicleItem) => (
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
          <Space direction="horizontal" size={12} wrap style={{ width: isMobile ? '100%' : 'auto' }}>
            <Select
              value={listingStatus}
              onChange={(val) => {
                setListingStatus(val);
                setPage(1);
              }}
              style={{ width: isMobile ? '100%' : 195, minWidth: 165 }}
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
              style={{ width: isMobile ? '100%' : 195, minWidth: 165 }}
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
    </div>
  );
};
