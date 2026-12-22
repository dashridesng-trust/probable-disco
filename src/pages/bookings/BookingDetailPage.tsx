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
  Alert,
  App,
} from 'antd';
import {
  ArrowLeftOutlined,
  StopOutlined,
  SafetyCertificateOutlined,
  DollarOutlined,
  UserOutlined,
  CarOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';
import { formatKoboToNgn } from '../../lib/currency';
import { ReasonCaptureModal } from '../../components/dialogs/ReasonCaptureModal';
import { BookingTimer } from '../../components/bookings/BookingTimer';

const { Title, Text } = Typography;

const TERMINAL_STATUSES = new Set(['CANCELLED', 'REJECTED', 'EXPIRED', 'COMPLETED']);

export const BookingDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();
  const stateBooking = (location.state as { booking?: any } | null)?.booking ?? null;
  const { mode } = useRouticTheme();
  const { message } = App.useApp();
  const isLight = mode === 'light';

  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  const [loading, setLoading] = useState(!stateBooking);
  const [data, setData] = useState<any>(stateBooking);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    if (!stateBooking) setLoading(true);
    try {
      const res = await apiClient.get(`/bookings/${id}`);
      const bookingPayload = res.data?.data ?? res.data;
      if (bookingPayload && bookingPayload._id) {
        setData(bookingPayload);
      }
    } catch (err: unknown) {
      if (!stateBooking) {
        const errorMsg =
          err && typeof err === 'object' && 'message' in err
            ? String((err as { message: string }).message)
            : 'Failed to load booking details';
        message.error(errorMsg);
      }
    } finally {
      setLoading(false);
    }
  }, [id, stateBooking, message]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const handleAdminCancel = async (reason: string) => {
    if (!id) return;
    setCancelling(true);
    try {
      const res = await apiClient.post(`/bookings/${id}/cancel`, { reason });
      const updated = res.data?.data ?? res.data;
      message.success('Booking cancelled by administrator.');
      setCancelModalOpen(false);
      if (updated && updated._id) {
        setData(updated);
      } else {
        fetchDetail();
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to cancel booking';
      message.error(errorMsg);
    } finally {
      setCancelling(false);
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
          Booking record not found.
        </Text>
        <div style={{ marginTop: 16 }}>
          <Button onClick={() => navigate('/bookings')}>Return to Bookings</Button>
        </div>
      </Card>
    );
  }

  const canCancel = !TERMINAL_STATUSES.has(data.status);
  const vehicle = data.vehicleId && typeof data.vehicleId === 'object' ? data.vehicleId : null;
  const renter = data.renterUserId && typeof data.renterUserId === 'object' ? data.renterUserId : null;
  const owner = data.ownerUserId && typeof data.ownerUserId === 'object' ? data.ownerUserId : null;
  const price = data.priceSnapshot || {};

  return (
    <div style={{ maxWidth: 1360, margin: '0 auto' }}>
      {/* Header */}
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
            onClick={() => navigate('/bookings')}
            size="small"
            style={{
              marginBottom: 10,
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Back to Bookings Ledger
          </Button>
          <div>
            <span className="routic-eyebrow" style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }}>
              Booking Dossier — {data.status}
            </span>
            <Title level={2} style={{ margin: '4px 0 0 0', color: primaryInk }}>
              {vehicle?.specs
                ? `${vehicle.specs.year} ${vehicle.specs.make} ${vehicle.specs.model}`
                : `Booking #${data._id}`}
            </Title>
          </div>
        </div>

        <Space direction="horizontal" size={12}>
          <Button
            danger
            type="primary"
            size="large"
            icon={<StopOutlined />}
            disabled={!canCancel}
            onClick={() => setCancelModalOpen(true)}
            style={
              canCancel
                ? {
                    backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                    borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                    color: ROUTIC_COLORS.WARM_PARCHMENT,
                    fontWeight: 600,
                  }
                : undefined
            }
          >
            {canCancel ? 'Cancel Booking (Admin)' : `Terminal (${data.status})`}
          </Button>
        </Space>
      </div>

      {data.cancellation && (
        <Alert
          type="warning"
          showIcon
          style={{
            marginBottom: 20,
            borderRadius: 10,
            backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE,
            borderColor: cardBorder,
            borderLeft: `4px solid ${ROUTIC_COLORS.BRIGHT_ORANGE}`,
          }}
          message={`Booking Cancelled by ${data.cancellation.cancelledBy}`}
          description={`Reason: ${data.cancellation.reason || 'No reason recorded'} — Refund: ${formatKoboToNgn(
            data.cancellation.refundAmountKobo,
          )} | Penalty: ${formatKoboToNgn(data.cancellation.penaltyAmountKobo)}`}
        />
      )}

      {(data.timers?.activeTimer || data.status === 'EXPIRED' || data.timers?.isExpired) && (
        <Card
          variant="outlined"
          style={{
            marginBottom: 20,
            borderRadius: 12,
            backgroundColor: cardSurface,
            borderColor: cardBorder,
          }}
        >
          <BookingTimer
            status={data.status}
            timers={data.timers}
            responseDeadline={data.responseDeadline}
            paymentDeadline={data.paymentDeadline}
            variant="detailed"
          />
        </Card>
      )}

      <Row gutter={[20, 20]}>
        {/* Booking Lifecycle & Deadlines */}
        <Col xs={24} lg={12}>
          <Card
            title={<span style={{ color: primaryInk }}>Booking Metadata &amp; Schedule</span>}
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              marginBottom: 20,
            }}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Booking ID">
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
              <Descriptions.Item label="Pickup Date">
                <span className="routic-numeral">
                  {dayjs(data.startAt).format('YYYY-MM-DD HH:mm')}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Return Date">
                <span className="routic-numeral">
                  {dayjs(data.endAt).format('YYYY-MM-DD HH:mm')}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Host Response Deadline">
                <span className="routic-numeral">
                  {dayjs(data.responseDeadline).format('YYYY-MM-DD HH:mm')}
                </span>
              </Descriptions.Item>
              {data.paymentDeadline && (
                <Descriptions.Item label="Payment Deadline">
                  <span className="routic-numeral">
                    {dayjs(data.paymentDeadline).format('YYYY-MM-DD HH:mm')}
                  </span>
                </Descriptions.Item>
              )}
              {data.specialRequests && (
                <Descriptions.Item label="Special Requests">
                  {data.specialRequests}
                </Descriptions.Item>
              )}
              {data.rejectionReason && (
                <Descriptions.Item label="Host Rejection Reason">
                  <Text style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }}>{data.rejectionReason}</Text>
                </Descriptions.Item>
              )}
              {data.pickupDetails?.pickupInstructions && (
                <Descriptions.Item label="Pickup Instructions">
                  <Text style={{ color: primaryInk }}>{data.pickupDetails.pickupInstructions}</Text>
                </Descriptions.Item>
              )}
              {data.pickupDetails?.existingDamageNotes && (
                <Descriptions.Item label="Existing Damage Notes">
                  <Text style={{ color: ROUTIC_COLORS.GOLDEN_AMBER, fontWeight: 500 }}>
                    {data.pickupDetails.existingDamageNotes}
                  </Text>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          {/* Participants & Vehicle */}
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
                {renter?.email ? ` (${renter.email})` : ''}
              </Descriptions.Item>
              <Descriptions.Item label="Host / Owner">
                <Text strong style={{ color: primaryInk }}>
                  {owner
                    ? `${owner.firstName || ''} ${owner.lastName || ''}`.trim() || owner.email
                    : 'Unknown'}
                </Text>
                {owner?.email ? ` (${owner.email})` : ''}
              </Descriptions.Item>
              <Descriptions.Item label="Vehicle Plate">
                <Space>
                  <CarOutlined style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }} />
                  <Text code strong>{vehicle?.plateNumber || 'N/A'}</Text>
                  {vehicle?._id && (
                    <Button
                      type="link"
                      size="small"
                      onClick={() => navigate(`/vehicles/${vehicle._id}`)}
                      style={{ padding: 0 }}
                    >
                      View Vehicle
                    </Button>
                  )}
                </Space>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>

        {/* Itemized Price Snapshot & Agreement Audit */}
        <Col xs={24} lg={12}>
          <Card
            title={
              <Space>
                <DollarOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
                <span style={{ color: primaryInk }}>Itemized Price Snapshot ({price.currency || 'NGN'})</span>
              </Space>
            }
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              marginBottom: 20,
            }}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Daily Rate">
                <span className="routic-numeral">{formatKoboToNgn(price.dailyRateKobo)}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Rental Duration">
                <span className="routic-numeral">{price.totalDays ?? 1} day(s)</span>
              </Descriptions.Item>
              <Descriptions.Item label="Rental Subtotal">
                <span className="routic-numeral">{formatKoboToNgn(price.subtotalKobo)}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Platform Service Fee">
                <span className="routic-numeral">{formatKoboToNgn(price.platformFeeKobo)}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Caution Security Deposit">
                <span className="routic-numeral">{formatKoboToNgn(price.securityDepositKobo)}</span>
              </Descriptions.Item>
              <Descriptions.Item label="Total Payable">
                <Text strong className="routic-numeral" style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, fontSize: 16 }}>
                  {formatKoboToNgn(price.totalAmountKobo)}
                </Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>

          <Card
            title={
              <Space>
                <SafetyCertificateOutlined style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }} />
                <span style={{ color: primaryInk }}>Rental Agreement Acceptance Audit</span>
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
              <Descriptions.Item label="Agreement Version">
                <Text code>{data.agreementSignature?.agreementVersion || 'v1.0'}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Accepted At">
                <span className="routic-numeral">
                  {data.agreementSignature?.acceptedAt
                    ? dayjs(data.agreementSignature.acceptedAt).format('YYYY-MM-DD HH:mm:ss')
                    : '—'}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Client IP Address">
                <Text code>{data.agreementSignature?.ipAddress || 'Unavailable'}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="User Agent">
                <Text style={{ fontSize: 12, color: secondaryInk }}>
                  {data.agreementSignature?.userAgent || 'Unavailable'}
                </Text>
              </Descriptions.Item>
            </Descriptions>
          </Card>
        </Col>
      </Row>

      <ReasonCaptureModal
        visible={cancelModalOpen}
        title="Administrative Booking Cancellation"
        actionName="Cancel Booking"
        targetDescription={`Booking #${data._id} (${data.status})`}
        danger
        confirmLoading={cancelling}
        onConfirm={handleAdminCancel}
        onCancel={() => setCancelModalOpen(false)}
      />
    </div>
  );
};
