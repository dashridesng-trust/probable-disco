import React, { useState, useEffect, useCallback } from 'react';
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Space,
  Typography,
  Descriptions,
  Modal,
  Form,
  Input,
  InputNumber,
  Radio,
  Image,
  App,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  StopOutlined,
  EnvironmentOutlined,
  DollarOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';
import { VehicleAvailabilityCalendar } from '../../components/vehicles/VehicleAvailabilityCalendar';

const { Title, Text } = Typography;
const { TextArea } = Input;

export const VehicleDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const stateVehicle = (location.state as { vehicle?: any } | null)?.vehicle ?? null;
  const { mode } = useRouticTheme();
  const { message } = App.useApp();
  const isLight = mode === 'light';

  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  const [loading, setLoading] = useState(!stateVehicle);
  const [data, setData] = useState<any>(stateVehicle);
  const [isReviewModalVisible, setIsReviewModalVisible] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [form] = Form.useForm();

  const fetchDetail = useCallback(async (forceNetwork = false) => {
    if (!id) return;
    if (!forceNetwork && stateVehicle && stateVehicle._id === id) {
      setData(stateVehicle);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const res = await apiClient.get(`/vehicles/admin/${id}`);
      if (res.data?.success && res.data.data) {
        setData(res.data.data);
        return;
      }
    } catch {
      try {
        const queueRes = await apiClient.get('/vehicles/admin/queue', {
          params: { page: 1, limit: 50 },
        });
        const list = queueRes.data?.vehicles ?? queueRes.data?.data ?? [];
        const match = Array.isArray(list)
          ? list.find((v: any) => v._id === id || v.id === id)
          : null;
        if (match) {
          setData(match);
          return;
        }
      } catch (err: unknown) {
        const errorMsg =
          err && typeof err === 'object' && 'message' in err
            ? String((err as { message: string }).message)
            : 'Failed to load vehicle details';
        message.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  }, [id, stateVehicle, message]);

  useEffect(() => {
    fetchDetail(false);
  }, [fetchDetail]);

  const handleReviewSubmit = async (values: any) => {
    if (!id) return;
    setSubmittingReview(true);
    try {
      const payload: Record<string, unknown> = {
        action: values.action,
      };

      if (values.reason?.trim()) {
        payload.reason = values.reason.trim();
      }

      if (values.securityDepositNgn !== undefined && values.securityDepositNgn !== null) {
        // Convert NGN to kobo
        payload.securityDepositAmount = Math.round(values.securityDepositNgn * 100);
      }

      const res = await apiClient.patch(`/vehicles/admin/${id}/review`, payload);
      if (res.data?.success) {
        message.success('Vehicle listing adjudicated successfully.');
        setIsReviewModalVisible(false);
        form.resetFields();
        if (res.data.data) {
          setData(res.data.data);
        } else {
          fetchDetail(true);
        }
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to adjudicate vehicle listing';
      message.error(errorMsg);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <Card
        loading
        variant="outlined"
        style={{
          borderRadius: 12,
          backgroundColor: cardSurface,
          borderColor: cardBorder,
        }}
      />
    );
  }

  if (!data) {
    return (
      <Card
        variant="outlined"
        style={{
          borderRadius: 12,
          textAlign: 'center',
          padding: 48,
          backgroundColor: cardSurface,
          borderColor: cardBorder,
        }}
      >
        <Text className="routic-serif-italic" style={{ color: secondaryInk, fontSize: 16 }}>
          Vehicle record not found.
        </Text>
        <div style={{ marginTop: 16 }}>
          <Button onClick={() => navigate('/vehicles')}>Return to Queue</Button>
        </div>
      </Card>
    );
  }

  const dailyRateNgn = (data.pricing?.dailyRate || 0) / 100;
  const depositNgn = (data.pricing?.securityDepositAmount || 0) / 100;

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
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate('/vehicles')}
            size="small"
            style={{
              marginBottom: 10,
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Back to Listings Queue
          </Button>
          <div>
            <span className="routic-eyebrow" style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }}>
              Vehicle Dossier — {data.plateNumber || 'Unregistered Plate'}
            </span>
            <Title
              level={2}
              style={{
                margin: '4px 0 0 0',
                color: primaryInk,
              }}
            >
              {data.specs?.year} {data.specs?.make} {data.specs?.model}
            </Title>
          </div>
        </div>

        <Space direction="horizontal" size={12}>
          <Button
            type="primary"
            size="large"
            onClick={() => {
              form.setFieldsValue({
                action: 'APPROVE',
                securityDepositNgn: depositNgn > 0 ? depositNgn : 50000,
              });
              setIsReviewModalVisible(true);
            }}
            style={{
              backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              fontWeight: 600,
              padding: '0 22px',
            }}
          >
            Review &amp; Adjudicate
          </Button>
        </Space>
      </div>

      <Row gutter={[20, 20]}>
        {/* Specs & Pricing */}
        <Col xs={24} lg={8}>
          <Card
            title={<span style={{ color: primaryInk }}>Specifications &amp; Pricing</span>}
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              marginBottom: 20,
            }}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Registration Plate">
                <Text code strong>{data.plateNumber}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="VIN">
                <Text code>{data.vin || 'N/A'}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Listing Status">
                <Tag
                  style={{
                    backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                    color: ROUTIC_COLORS.WARM_PARCHMENT,
                    border: 'none',
                    fontWeight: 600,
                  }}
                >
                  {data.listingStatus}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Verification">
                <Tag
                  style={{
                    backgroundColor: ROUTIC_COLORS.GOLDEN_AMBER,
                    color: ROUTIC_COLORS.CHARCOAL_INK,
                    border: 'none',
                    fontWeight: 600,
                  }}
                >
                  {data.verificationStatus}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Transmission">{data.specs?.transmission}</Descriptions.Item>
              <Descriptions.Item label="Fuel Type">{data.specs?.fuelType}</Descriptions.Item>
              <Descriptions.Item label="Body Type">{data.specs?.bodyType}</Descriptions.Item>
              <Descriptions.Item label="Seats / Doors">
                {data.specs?.seats} Seats — {data.specs?.doors} Doors
              </Descriptions.Item>
              <Descriptions.Item label="Daily Rate">
                <Text strong className="routic-numeral" style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, fontSize: 16 }}>
                  ₦{dailyRateNgn.toLocaleString()}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Deposit Amount">
                <Text strong className="routic-numeral" style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }}>
                  {depositNgn > 0 ? `₦${depositNgn.toLocaleString()}` : 'None Fixed'}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Submitted">
                <span className="routic-numeral">
                  {dayjs(data.createdAt).format('YYYY-MM-DD HH:mm')}
                </span>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          {/* Location Details */}
          <Card
            title={
              <Space>
                <EnvironmentOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
                <span style={{ color: primaryInk }}>Location &amp; Handover Address</span>
              </Space>
            }
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
            }}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Public Area">
                {data.location?.publicApproximate?.neighborhood},{' '}
                {data.location?.publicApproximate?.city},{' '}
                {data.location?.publicApproximate?.state}
              </Descriptions.Item>
              <Descriptions.Item label="Private Street Address">
                <Text strong style={{ color: primaryInk }}>
                  {data.location?.privatePickupAddress?.streetAddress || 'Restricted'}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Landmark">
                {data.location?.privatePickupAddress?.landmark || 'None provided'}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Vehicle Photos Gallery */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <span style={{ color: primaryInk }}>
                Inspection Media Gallery ({data.media?.length || 0} Photos)
              </span>
            }
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
            }}
          >
            <Row gutter={[16, 16]}>
              {data.media?.map((photo: any, idx: number) => (
                <Col xs={24} sm={12} key={idx}>
                  <Card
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
                    <div style={{ marginBottom: 8 }}>
                      <Tag
                        style={{
                          backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                          color: ROUTIC_COLORS.WARM_PARCHMENT,
                          border: 'none',
                        }}
                      >
                        {photo.type || 'PHOTO'}
                      </Tag>
                      {photo.isPrimary && (
                        <Tag
                          style={{
                            backgroundColor: ROUTIC_COLORS.GOLDEN_AMBER,
                            color: ROUTIC_COLORS.CHARCOAL_INK,
                            border: 'none',
                            fontWeight: 600,
                          }}
                        >
                          PRIMARY
                        </Tag>
                      )}
                    </div>
                    <div
                      style={{
                        height: 210,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: isLight
                          ? ROUTIC_COLORS.WARM_PARCHMENT
                          : ROUTIC_COLORS.DARK_NAVY,
                        borderRadius: 8,
                        overflow: 'hidden',
                      }}
                    >
                      {photo.type === 'WALKAROUND_VIDEO' ? (
                        <video
                          src={photo.url}
                          controls
                          style={{ maxHeight: 210, width: '100%', objectFit: 'contain' }}
                        />
                      ) : (
                        <Image
                          src={photo.url}
                          alt={photo.type || 'Vehicle photo'}
                          style={{ maxHeight: 210, objectFit: 'contain' }}
                        />
                      )}
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          </Card>

          {id && <VehicleAvailabilityCalendar vehicleId={id} />}
        </Col>
      </Row>

      {/* Review Modal */}
      <Modal
        title="Adjudicate Vehicle Listing"
        open={isReviewModalVisible}
        onCancel={() => setIsReviewModalVisible(false)}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleReviewSubmit}
          initialValues={{ action: 'APPROVE', securityDepositNgn: depositNgn }}
        >
          <Form.Item
            name="action"
            label="Administrative Action"
            rules={[{ required: true, message: 'Please select an action' }]}
          >
            <Radio.Group buttonStyle="solid" style={{ width: '100%' }}>
              <Radio.Button value="APPROVE" style={{ width: '33%', textAlign: 'center' }}>
                <CheckCircleOutlined /> Approve
              </Radio.Button>
              <Radio.Button value="REJECT" style={{ width: '33%', textAlign: 'center' }}>
                <CloseCircleOutlined /> Reject
              </Radio.Button>
              <Radio.Button value="SUSPEND" style={{ width: '33%', textAlign: 'center' }}>
                <StopOutlined /> Suspend
              </Radio.Button>
            </Radio.Group>
          </Form.Item>

          <Form.Item
            name="reason"
            label="Decision Reason (Mandatory Compliance Reason)"
            rules={[{ required: true, message: 'Reason is required for the audit trail' }]}
          >
            <TextArea
              rows={3}
              placeholder="e.g., Valid documents, clear inspection photos, roadworthy"
            />
          </Form.Item>

          <Form.Item
            name="securityDepositNgn"
            label="Approved Security Deposit (NGN)"
            help="Fixed exclusively by admin. Set in Naira (will be converted to kobo minor units)."
          >
            <InputNumber
              style={{ width: '100%' }}
              prefix={<DollarOutlined />}
              formatter={(value) => `₦ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
              parser={(value) => (value ? Number(value.replace(/₦\s?|(,*)/g, '')) : 0) as any}
              min={0}
            />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
            <Button onClick={() => setIsReviewModalVisible(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submittingReview}
              style={{
                backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              }}
            >
              Commit Review Decision
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
