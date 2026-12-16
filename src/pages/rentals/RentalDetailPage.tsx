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
  App,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  UserOutlined,
  CarOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

const { Title, Text } = Typography;

export const RentalDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const stateRental = (location.state as { rental?: any } | null)?.rental ?? null;
  const { mode } = useRouticTheme();
  const { message } = App.useApp();
  const isLight = mode === 'light';

  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  const [loading, setLoading] = useState(!stateRental);
  const [data, setData] = useState<any>(stateRental);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    if (!stateRental) setLoading(true);
    try {
      const res = await apiClient.get(`/rentals/${id}`);
      const payload = res.data?.data ?? res.data;
      if (payload && payload._id) {
        setData(payload);
      }
    } catch (err: unknown) {
      if (!stateRental) {
        const errorMsg =
          err && typeof err === 'object' && 'message' in err
            ? String((err as { message: string }).message)
            : 'Failed to load rental details';
        message.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  }, [id, stateRental, message]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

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
          Rental record not found.
        </Text>
        <div style={{ marginTop: 16 }}>
          <Button onClick={() => navigate('/rentals')}>Return to Rentals</Button>
        </div>
      </Card>
    );
  }

  const vehicle = data.vehicleId && typeof data.vehicleId === 'object' ? data.vehicleId : null;
  const renter = data.renterUserId && typeof data.renterUserId === 'object' ? data.renterUserId : null;
  const owner = data.ownerUserId && typeof data.ownerUserId === 'object' ? data.ownerUserId : null;
  const bookingId =
    data.bookingId && typeof data.bookingId === 'object' ? data.bookingId._id : data.bookingId;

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
            onClick={() => navigate('/rentals')}
            size="small"
            style={{
              marginBottom: 10,
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Back to Rentals Board
          </Button>
          <div>
            <span className="routic-eyebrow" style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }}>
              Rental Dossier — {data.status}
            </span>
            <Title level={2} style={{ margin: '4px 0 0 0', color: primaryInk }}>
              {vehicle?.specs
                ? `${vehicle.specs.year} ${vehicle.specs.make} ${vehicle.specs.model}`
                : `Rental #${data._id}`}
            </Title>
          </div>
        </div>

        {bookingId && (
          <Button
            onClick={() => navigate(`/bookings/${bookingId}`)}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            View Linked Booking
          </Button>
        )}
      </div>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={12}>
          <Card
            title={<span style={{ color: primaryInk }}>Rental Timeline &amp; Status</span>}
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              marginBottom: 20,
            }}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Rental ID">
                <Text code>{data._id}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag
                  style={{
                    backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                    color: ROUTIC_COLORS.WARM_PARCHMENT,
                    border: 'none',
                    fontWeight: 600,
                  }}
                >
                  {data.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Scheduled Start">
                <span className="routic-numeral">
                  {dayjs(data.startAt).format('YYYY-MM-DD HH:mm')}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Scheduled End">
                <span className="routic-numeral">
                  {dayjs(data.endAt).format('YYYY-MM-DD HH:mm')}
                </span>
              </Descriptions.Item>
              {data.activatedAt && (
                <Descriptions.Item label="Activated At">
                  <span className="routic-numeral">
                    {dayjs(data.activatedAt).format('YYYY-MM-DD HH:mm:ss')}
                  </span>
                </Descriptions.Item>
              )}
              {data.returnedAt && (
                <Descriptions.Item label="Returned At">
                  <span className="routic-numeral">
                    {dayjs(data.returnedAt).format('YYYY-MM-DD HH:mm:ss')}
                  </span>
                </Descriptions.Item>
              )}
              {data.completedAt && (
                <Descriptions.Item label="Completed At">
                  <span className="routic-numeral">
                    {dayjs(data.completedAt).format('YYYY-MM-DD HH:mm:ss')}
                  </span>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          <Card
            title={
              <Space>
                <UserOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
                <span style={{ color: primaryInk }}>Participants &amp; Vehicle</span>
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
              <Descriptions.Item label="Renter">
                <Text strong style={{ color: primaryInk }}>
                  {renter
                    ? `${renter.firstName || ''} ${renter.lastName || ''}`.trim() || renter.email
                    : 'Unknown'}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Host / Owner">
                <Text strong style={{ color: primaryInk }}>
                  {owner
                    ? `${owner.firstName || ''} ${owner.lastName || ''}`.trim() || owner.email
                    : 'Unknown'}
                </Text>
              </Descriptions.Item>
              <Descriptions.Item label="Vehicle Plate">
                <Space>
                  <CarOutlined style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }} />
                  <Text code strong>{vehicle?.plateNumber || 'N/A'}</Text>
                </Space>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card
            title={<span style={{ color: primaryInk }}>Dual-Party Handover Confirmation</span>}
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
            }}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Host Pickup Confirmation">
                {data.pickupConfirmation?.ownerConfirmedAt ? (
                  <Tag icon={<CheckCircleOutlined />} color="success">
                    Confirmed at{' '}
                    {dayjs(data.pickupConfirmation.ownerConfirmedAt).format('YYYY-MM-DD HH:mm')}
                  </Tag>
                ) : (
                  <Tag icon={<ClockCircleOutlined />}>Pending Host Confirmation</Tag>
                )}
              </Descriptions.Item>
              <Descriptions.Item label="Renter Pickup Confirmation">
                {data.pickupConfirmation?.renterConfirmedAt ? (
                  <Tag icon={<CheckCircleOutlined />} color="success">
                    Confirmed at{' '}
                    {dayjs(data.pickupConfirmation.renterConfirmedAt).format('YYYY-MM-DD HH:mm')}
                  </Tag>
                ) : (
                  <Tag icon={<ClockCircleOutlined />}>Pending Renter Confirmation</Tag>
                )}
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
