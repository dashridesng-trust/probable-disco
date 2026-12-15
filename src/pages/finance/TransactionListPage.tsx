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
  Alert,
  App,
  Grid,
} from 'antd';
import {
  ReloadOutlined,
  SyncOutlined,
  DollarOutlined,
  EyeOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';
import { formatKoboToNgn } from '../../lib/currency';

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

export interface PaymentTransactionItem {
  _id: string;
  bookingId?:
    | {
        _id: string;
        status?: string;
        startAt?: string;
        endAt?: string;
      }
    | string;
  renterUserId?:
    | {
        _id: string;
        firstName?: string;
        lastName?: string;
        email?: string;
      }
    | string;
  provider: string;
  providerReference: string;
  amountMinor: number;
  currency: string;
  status: 'INITIALIZED' | 'PENDING' | 'SUCCEEDED' | 'FAILED' | 'ABANDONED';
  paidAt?: string;
  failureReason?: string;
  createdAt: string;
}

export const TransactionListPage: React.FC = () => {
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
  const [reconciling, setReconciling] = useState(false);
  const [data, setData] = useState<PaymentTransactionItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        limit,
      };
      if (statusFilter !== 'ALL') {
        params['status'] = statusFilter;
      }

      const res = await apiClient.get('/payments/admin/transactions', { params });
      if (res.data?.success) {
        const rows = res.data.transactions ?? res.data.data ?? [];
        setData(Array.isArray(rows) ? rows : []);
        setTotal(res.data.total ?? rows.length ?? 0);
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to load payment transactions';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, message]);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const handleReconcilePending = async () => {
    setReconciling(true);
    try {
      const res = await apiClient.post('/payments/admin/reconcile');
      const reconciled = res.data?.reconciled ?? res.data?.data?.reconciled ?? 0;
      message.success(`Reconciliation complete — ${reconciled} pending transaction(s) updated.`);
      fetchTransactions();
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to reconcile pending payments';
      message.error(errorMsg);
    } finally {
      setReconciling(false);
    }
  };

  const getStatusTag = (status: PaymentTransactionItem['status']) => {
    switch (status) {
      case 'SUCCEEDED':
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
            SUCCEEDED
          </Tag>
        );
      case 'PENDING':
      case 'INITIALIZED':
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
            {status}
          </Tag>
        );
      case 'FAILED':
      case 'ABANDONED':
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
        return <Tag>{status}</Tag>;
    }
  };

  const columns = [
    {
      title: 'Paystack Reference',
      dataIndex: 'providerReference',
      key: 'providerReference',
      render: (ref: string) => (
        <Text code strong style={{ whiteSpace: 'nowrap' }}>
          {ref}
        </Text>
      ),
    },
    {
      title: 'Renter',
      key: 'renter',
      render: (_: unknown, r: PaymentTransactionItem) => {
        const renter =
          r.renterUserId && typeof r.renterUserId === 'object' ? r.renterUserId : null;
        return (
          <div>
            <Text strong style={{ color: primaryInk, display: 'block' }}>
              {renter
                ? `${renter.firstName || ''} ${renter.lastName || ''}`.trim() ||
                  renter.email ||
                  'Registered User'
                : 'Registered User'}
            </Text>
            {renter?.email && (
              <Text style={{ fontSize: 12, color: secondaryInk }}>{renter.email}</Text>
            )}
          </div>
        );
      },
    },
    {
      title: 'Amount',
      key: 'amountMinor',
      render: (_: unknown, r: PaymentTransactionItem) => (
        <Text
          strong
          className="routic-numeral"
          style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, whiteSpace: 'nowrap' }}
        >
          {formatKoboToNgn(r.amountMinor)}
        </Text>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (st: PaymentTransactionItem['status'], r: PaymentTransactionItem) => (
        <div>
          {getStatusTag(st)}
          {r.failureReason && (
            <div style={{ fontSize: 11, color: ROUTIC_COLORS.BRIGHT_ORANGE, marginTop: 4 }}>
              {r.failureReason}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Timestamp',
      key: 'timestamp',
      render: (_: unknown, r: PaymentTransactionItem) => (
        <div>
          <Text className="routic-numeral" style={{ color: primaryInk, whiteSpace: 'nowrap', display: 'block' }}>
            {dayjs(r.paidAt || r.createdAt).format('YYYY-MM-DD HH:mm')}
          </Text>
          <Text style={{ fontSize: 11, color: secondaryInk }}>
            {r.paidAt ? 'Paid' : 'Initiated'}
          </Text>
        </div>
      ),
    },
    {
      title: 'Booking',
      key: 'booking',
      align: 'right' as const,
      render: (_: unknown, r: PaymentTransactionItem) => {
        const bookingId =
          r.bookingId && typeof r.bookingId === 'object' ? r.bookingId._id : r.bookingId;
        return bookingId ? (
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => navigate(`/bookings/${bookingId}`)}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            View Booking
          </Button>
        ) : (
          <Text style={{ color: secondaryInk }}>—</Text>
        );
      },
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
          marginBottom: 20,
          flexWrap: 'wrap',
          gap: 16,
        }}
      >
        <div>
          <span
            className="routic-eyebrow"
            style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, marginBottom: 6 }}
          >
            Phase 5 Active — Financial Oversight
          </span>
          <Title level={2} style={{ margin: '0 0 6px 0', color: primaryInk }}>
            Payment Transactions &amp; Reconciliation
          </Title>
          <Paragraph className="routic-prose" style={{ color: secondaryInk, fontSize: 14, margin: 0 }}>
            Monitor Paystack settlement attempts, inspect reconciliation exceptions, and trigger
            server-to-server status verification.
          </Paragraph>
        </div>

        <Space direction="horizontal" size={12} wrap>
          <Button
            icon={<SyncOutlined spin={reconciling} />}
            onClick={handleReconcilePending}
            loading={reconciling}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Reconcile Pending
          </Button>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchTransactions()}
            loading={loading}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Refresh Ledger
          </Button>
        </Space>
      </div>

      <Alert
        type="info"
        showIcon
        icon={<LockOutlined style={{ color: ROUTIC_COLORS.ROYAL_NAVY }} />}
        style={{
          marginBottom: 20,
          borderRadius: 10,
          backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE,
          borderColor: cardBorder,
        }}
        message="Read-Only Financial Oversight Active"
        description="Money-moving actions (manual refunds and security deposit releases) remain disabled in this view pending Phase 8 payout policy approval."
      />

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
              { label: 'All Transaction Statuses', value: 'ALL' },
              { label: 'Succeeded', value: 'SUCCEEDED' },
              { label: 'Pending', value: 'PENDING' },
              { label: 'Initialized', value: 'INITIALIZED' },
              { label: 'Failed (Exceptions)', value: 'FAILED' },
              { label: 'Abandoned', value: 'ABANDONED' },
            ]}
          />

          <Text className="routic-numeral" style={{ color: secondaryInk, fontSize: 13 }}>
            Total: <Text strong style={{ color: primaryInk }}>{total}</Text> transactions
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
                <DollarOutlined
                  style={{ fontSize: 38, color: ROUTIC_COLORS.MUTED_BLUE_GRAY, marginBottom: 12 }}
                />
                <br />
                <Text className="routic-serif-italic" style={{ color: secondaryInk, fontSize: 15 }}>
                  No payment transactions found matching the current filters.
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
