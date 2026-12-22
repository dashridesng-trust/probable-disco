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
  SyncOutlined,
  CarOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

export interface RentalItem {
  _id: string;
  bookingId?: { _id: string; status?: string } | string;
  vehicleId?:
    | {
        _id: string;
        specs?: { make: string; model: string; year: number };
        plateNumber?: string;
      }
    | string;
  ownerUserId?: { _id: string; firstName?: string; lastName?: string; email?: string } | string;
  renterUserId?: { _id: string; firstName?: string; lastName?: string; email?: string } | string;
  status:
    | 'UPCOMING'
    | 'ACTIVE'
    | 'ENDING_SOON'
    | 'EXPIRED'
    | 'OVERDUE'
    | 'RETURN_PENDING'
    | 'COMPLETED'
    | 'DISPUTED'
    | 'INCIDENT_OPEN';
  startAt: string;
  endAt: string;
  pickupConfirmation?: {
    ownerConfirmedAt?: string;
    renterConfirmedAt?: string;
  };
  createdAt: string;
}

const formatParticipant = (
  user: RentalItem['renterUserId'] | RentalItem['ownerUserId'],
): string => {
  if (!user) return 'Unknown User';
  if (typeof user === 'string') return user;
  const full = `${user.firstName || ''} ${user.lastName || ''}`.trim();
  return full || user.email || 'Unknown User';
};

export const RentalListPage: React.FC = () => {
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
  const [syncing, setSyncing] = useState(false);
  const [data, setData] = useState<RentalItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const fetchRentals = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        limit,
      };
      if (statusFilter !== 'ALL') {
        params['status'] = statusFilter;
      }

      const res = await apiClient.get('/rentals/admin/all', { params });
      if (res.data?.success) {
        const rows = res.data.rentals ?? res.data.data ?? [];
        setData(Array.isArray(rows) ? rows : []);
        setTotal(res.data.total ?? rows.length ?? 0);
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to load rentals queue';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, message]);

  useEffect(() => {
    fetchRentals();
  }, [fetchRentals]);

  const handleSyncStatuses = async () => {
    setSyncing(true);
    try {
      const res = await apiClient.post('/rentals/admin/sync');
      const { endingSoon = 0, expired = 0, overdue = 0 } = res.data || {};
      message.success(
        `Status sync complete — ${endingSoon} ending soon, ${expired} expired, ${overdue} overdue.`,
      );
      fetchRentals();
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to sync rental statuses';
      message.error(errorMsg);
    } finally {
      setSyncing(false);
    }
  };

  const getStatusTag = (status: RentalItem['status']) => {
    switch (status) {
      case 'ACTIVE':
      case 'COMPLETED':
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
      case 'UPCOMING':
      case 'ENDING_SOON':
      case 'RETURN_PENDING':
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
      case 'OVERDUE':
      case 'EXPIRED':
      case 'DISPUTED':
      case 'INCIDENT_OPEN':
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
            {status.replace(/_/g, ' ')}
          </Tag>
        );
      default:
        return <Tag>{status}</Tag>;
    }
  };

  const columns = [
    {
      title: 'Vehicle',
      key: 'vehicle',
      render: (_: unknown, r: RentalItem) => {
        const vehicle = r.vehicleId && typeof r.vehicleId === 'object' ? r.vehicleId : null;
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
      render: (_: unknown, r: RentalItem) => (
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
      render: (_: unknown, r: RentalItem) => (
        <Text className="routic-numeral" style={{ color: primaryInk, whiteSpace: 'nowrap' }}>
          {dayjs(r.startAt).format('MMM D')} — {dayjs(r.endAt).format('MMM D, YYYY HH:mm')}
        </Text>
      ),
    },
    {
      title: 'Handover',
      key: 'handover',
      render: (_: unknown, r: RentalItem) => {
        const ownerOk = Boolean(r.pickupConfirmation?.ownerConfirmedAt);
        const renterOk = Boolean(r.pickupConfirmation?.renterConfirmedAt);
        return (
          <Space size={6} wrap={false}>
            <Tag
              icon={renterOk ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
              style={{
                marginInlineEnd: 0,
                backgroundColor: renterOk ? ROUTIC_COLORS.DEEP_NAVY : ROUTIC_COLORS.CREAM_SURFACE,
                color: renterOk ? ROUTIC_COLORS.WARM_PARCHMENT : ROUTIC_COLORS.SLATE_GRAY,
                border: 'none',
              }}
            >
              Renter
            </Tag>
            <Tag
              icon={ownerOk ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
              style={{
                marginInlineEnd: 0,
                backgroundColor: ownerOk ? ROUTIC_COLORS.DEEP_NAVY : ROUTIC_COLORS.CREAM_SURFACE,
                color: ownerOk ? ROUTIC_COLORS.WARM_PARCHMENT : ROUTIC_COLORS.SLATE_GRAY,
                border: 'none',
              }}
            >
              Owner
            </Tag>
          </Space>
        );
      },
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (st: RentalItem['status']) => getStatusTag(st),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right' as const,
      render: (_: unknown, record: RentalItem) => (
        <Button
          type="primary"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/rentals/${record._id}`, { state: { rental: record } })}
          style={{
            backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
            borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
            color: ROUTIC_COLORS.WARM_PARCHMENT,
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          Inspect Rental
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
            Phase 6 Active — Handover Operations
          </span>
          <Title level={2} style={{ margin: '0 0 6px 0', color: primaryInk }}>
            Active Rentals &amp; Handover Board
          </Title>
          <Paragraph className="routic-prose" style={{ color: secondaryInk, fontSize: 14, margin: 0 }}>
            Monitor dual-party handover confirmations, live rental windows, ending-soon alerts,
            and overdue return tracking.
          </Paragraph>
        </div>

        <Space direction="horizontal" size={12} wrap>
          <Button
            icon={<SyncOutlined spin={syncing} />}
            onClick={handleSyncStatuses}
            loading={syncing}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Sync Statuses
          </Button>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchRentals()}
            loading={loading}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Refresh Board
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
              { label: 'All Rental Statuses', value: 'ALL' },
              { label: 'Upcoming', value: 'UPCOMING' },
              { label: 'Active', value: 'ACTIVE' },
              { label: 'Ending Soon', value: 'ENDING_SOON' },
              { label: 'Overdue', value: 'OVERDUE' },
              { label: 'Return Pending', value: 'RETURN_PENDING' },
              { label: 'Expired', value: 'EXPIRED' },
              { label: 'Completed', value: 'COMPLETED' },
              { label: 'Disputed', value: 'DISPUTED' },
              { label: 'Incident Open', value: 'INCIDENT_OPEN' },
            ]}
          />

          <Text className="routic-numeral" style={{ color: secondaryInk, fontSize: 13 }}>
            Total: <Text strong style={{ color: primaryInk }}>{total}</Text> rentals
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
                  No rentals found matching the current filters.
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
