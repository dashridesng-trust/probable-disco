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
  CalendarOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';
import { formatKoboToNgn } from '../../lib/currency';
import { BookingTimer, type BookingTimerInfo } from '../../components/bookings/BookingTimer';

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

export interface BookingItem {
  _id: string;
  vehicleId?: {
    _id: string;
    specs?: {
      make: string;
      model: string;
      year: number;
    };
    plateNumber?: string;
  } | string;
  ownerUserId?: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  } | string;
  renterUserId?: {
    _id: string;
    firstName?: string;
    lastName?: string;
    email?: string;
  } | string;
  startAt: string;
  endAt: string;
  status:
    | 'REQUESTED'
    | 'APPROVED'
    | 'PAYMENT_PENDING'
    | 'CONFIRMED'
    | 'REJECTED'
    | 'CANCELLED'
    | 'EXPIRED'
    | 'COMPLETED';
  responseDeadline?: string;
  paymentDeadline?: string;
  timers?: BookingTimerInfo | null;
  priceSnapshot?: {
    dailyRateKobo: number;
    totalDays: number;
    subtotalKobo: number;
    platformFeeKobo: number;
    securityDepositKobo: number;
    totalAmountKobo: number;
    currency: string;
  };
  createdAt: string;
}

const formatParticipant = (
  user: BookingItem['renterUserId'] | BookingItem['ownerUserId'],
): string => {
  if (!user) return 'Unknown User';
  if (typeof user === 'string') return user;
  const full = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  return full || user.email || 'Unknown User';
};

export const BookingListPage: React.FC = () => {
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
  const [runningCron, setRunningCron] = useState(false);
  const [data, setData] = useState<BookingItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        limit,
      };
      if (statusFilter !== 'ALL') {
        params['status'] = statusFilter;
      }

      const res = await apiClient.get('/bookings/admin/all', { params });
      if (res.data?.success) {
        const rows = res.data.bookings ?? res.data.items ?? res.data.data ?? [];
        setData(Array.isArray(rows) ? rows : []);
        setTotal(res.data.total ?? rows.length ?? 0);
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to load bookings queue';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, message]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  const handleRunExpiryMaintenance = async () => {
    setRunningCron(true);
    try {
      const res = await apiClient.post('/bookings/admin/expire');
      const expiredCount = res.data?.expiredCount ?? res.data?.data?.expiredCount ?? 0;
      message.success(`Expiry check complete — ${expiredCount} stale booking(s) expired.`);
      fetchBookings();
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to run booking expiry check';
      message.error(errorMsg);
    } finally {
      setRunningCron(false);
    }
  };

  const getStatusTag = (status: BookingItem['status']) => {
    switch (status) {
      case 'CONFIRMED':
      case 'COMPLETED':
      case 'APPROVED':
        return (
          <Tag
            style={{
              backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              border: 'none',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {status}
          </Tag>
        );
      case 'REQUESTED':
      case 'PAYMENT_PENDING':
        return (
          <Tag
            style={{
              backgroundColor: ROUTIC_COLORS.GOLDEN_AMBER,
              color: ROUTIC_COLORS.CHARCOAL_INK,
              border: 'none',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            {status.replace(/_/g, ' ')}
          </Tag>
        );
      case 'CANCELLED':
      case 'REJECTED':
        return (
          <Tag
            style={{
              backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              border: 'none',
              fontWeight: 600,
              whiteSpace: 'nowrap',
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
              whiteSpace: 'nowrap',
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
      render: (_: unknown, r: BookingItem) => {
        const vehicle =
          r.vehicleId && typeof r.vehicleId === 'object' ? r.vehicleId : null;
        return (
          <div>
            <Text strong style={{ color: primaryInk, display: 'block' }}>
              {vehicle?.specs
                ? `${vehicle.specs.year} ${vehicle.specs.make} ${vehicle.specs.model}`
                : 'Vehicle Record'}
            </Text>
            <Text style={{ fontSize: 12, color: secondaryInk }}>
              Plate: <Text code>{vehicle?.plateNumber || 'N/A'}</Text>
            </Text>
          </div>
        );
      },
    },
    {
      title: 'Renter / Host',
      key: 'participants',
      render: (_: unknown, r: BookingItem) => (
        <div>
          <Text style={{ color: primaryInk, display: 'block', fontSize: 13 }}>
            <strong>Renter:</strong> {formatParticipant(r.renterUserId)}
          </Text>
          <Text style={{ color: secondaryInk, fontSize: 12 }}>
            <strong>Host:</strong> {formatParticipant(r.ownerUserId)}
          </Text>
        </div>
      ),
    },
    {
      title: 'Rental Window',
      key: 'dates',
      render: (_: unknown, r: BookingItem) => (
        <div>
          <Text className="routic-numeral" style={{ color: primaryInk, whiteSpace: 'nowrap', display: 'block' }}>
            {dayjs(r.startAt).format('MMM D')} — {dayjs(r.endAt).format('MMM D, YYYY')}
          </Text>
          <Text className="routic-numeral" style={{ fontSize: 12, color: secondaryInk }}>
            {r.priceSnapshot?.totalDays ?? 1} day(s)
          </Text>
        </div>
      ),
    },
    {
      title: 'Total Amount',
      key: 'amount',
      render: (_: unknown, r: BookingItem) => (
        <Text
          strong
          className="routic-numeral"
          style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, whiteSpace: 'nowrap' }}
        >
          {formatKoboToNgn(r.priceSnapshot?.totalAmountKobo)}
        </Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (st: BookingItem['status']) => getStatusTag(st),
    },
    {
      title: 'SLA Timer',
      key: 'timers',
      render: (_: unknown, r: BookingItem) => (
        <BookingTimer
          status={r.status}
          timers={r.timers}
          responseDeadline={r.responseDeadline}
          paymentDeadline={r.paymentDeadline}
          variant="compact"
        />
      ),
    },
    {
      title: 'Requested At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date: string) => (
        <Text className="routic-numeral" style={{ color: secondaryInk, whiteSpace: 'nowrap' }}>
          {dayjs(date).format('YYYY-MM-DD HH:mm')}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right' as const,
      render: (_: unknown, record: BookingItem) => (
        <Button
          type="primary"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/bookings/${record._id}`, { state: { booking: record } })}
          style={{
            backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
            borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
            color: ROUTIC_COLORS.WARM_PARCHMENT,
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          Inspect Booking
        </Button>
      ),
    },
  ];

  return (
    <div style={{ maxWidth: 1360, margin: '0 auto' }}>
      {/* Editorial Header */}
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
            Phase 4 Active — Booking Operations
          </span>
          <Title level={2} style={{ margin: '0 0 6px 0', color: primaryInk }}>
            Bookings Management Ledger
          </Title>
          <Paragraph className="routic-prose" style={{ color: secondaryInk, fontSize: 14, margin: 0 }}>
            Monitor booking lifecycles, itemized kobo-to-NGN price snapshots, agreement
            signatures, and execute administrative cancellations with mandatory audit reasons.
          </Paragraph>
        </div>

        <Space direction="horizontal" size={12} wrap>
          <Button
            icon={<ClockCircleOutlined />}
            onClick={handleRunExpiryMaintenance}
            loading={runningCron}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Expire Stale Bookings
          </Button>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchBookings()}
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
          <Select
            value={statusFilter}
            onChange={(val) => {
              setStatusFilter(val);
              setPage(1);
            }}
            style={{ width: isMobile ? '100%' : 220, minWidth: 180 }}
            options={[
              { label: 'All Booking Statuses', value: 'ALL' },
              { label: 'Requested', value: 'REQUESTED' },
              { label: 'Approved', value: 'APPROVED' },
              { label: 'Payment Pending', value: 'PAYMENT_PENDING' },
              { label: 'Confirmed', value: 'CONFIRMED' },
              { label: 'Completed', value: 'COMPLETED' },
              { label: 'Cancelled', value: 'CANCELLED' },
              { label: 'Rejected', value: 'REJECTED' },
              { label: 'Expired', value: 'EXPIRED' },
            ]}
          />

          <Text className="routic-numeral" style={{ color: secondaryInk, fontSize: 13 }}>
            Total: <Text strong style={{ color: primaryInk }}>{total}</Text> bookings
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
                <CalendarOutlined
                  style={{ fontSize: 38, color: ROUTIC_COLORS.MUTED_BLUE_GRAY, marginBottom: 12 }}
                />
                <br />
                <Text className="routic-serif-italic" style={{ color: secondaryInk, fontSize: 15 }}>
                  No bookings found matching the current filters.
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
