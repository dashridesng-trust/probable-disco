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
  SafetyCertificateOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

export interface InspectionListItem {
  _id: string;
  rentalId?:
    | {
        _id: string;
        status?: string;
        vehicleId?: {
          _id: string;
          specs?: { make: string; model: string; year: number };
          plateNumber?: string;
        };
      }
    | string;
  type: 'PICKUP' | 'RETURN';
  actorUserId?: { _id: string; firstName?: string; lastName?: string; email?: string } | string;
  odometerKm: number;
  fuelLevel: string;
  status: 'SUBMITTED' | 'CONFIRMED' | 'DISPUTED';
  submittedAt: string;
  disputeReason?: string;
}

export const InspectionListPage: React.FC = () => {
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
  const [data, setData] = useState<InspectionListItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [typeFilter, setTypeFilter] = useState<string>('ALL');

  const fetchInspections = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        limit,
      };
      if (statusFilter !== 'ALL') params['status'] = statusFilter;
      if (typeFilter !== 'ALL') params['type'] = typeFilter;

      const res = await apiClient.get('/inspections/admin/all', { params });
      if (res.data?.success) {
        const rows = res.data.inspections ?? res.data.data ?? [];
        setData(Array.isArray(rows) ? rows : []);
        setTotal(res.data.total ?? rows.length ?? 0);
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to load inspections queue';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [page, limit, statusFilter, typeFilter, message]);

  useEffect(() => {
    fetchInspections();
  }, [fetchInspections]);

  const getStatusTag = (status: InspectionListItem['status']) => {
    switch (status) {
      case 'CONFIRMED':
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
            CONFIRMED
          </Tag>
        );
      case 'DISPUTED':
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
            DISPUTED
          </Tag>
        );
      default:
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
    }
  };

  const columns = [
    {
      title: 'Vehicle / Rental',
      key: 'vehicle',
      render: (_: unknown, r: InspectionListItem) => {
        const rental = r.rentalId && typeof r.rentalId === 'object' ? r.rentalId : null;
        const vehicle = rental?.vehicleId;
        return (
          <div>
            <Text strong style={{ color: primaryInk, display: 'block' }}>
              {vehicle?.specs
                ? `${vehicle.specs.year} ${vehicle.specs.make} ${vehicle.specs.model}`
                : 'Vehicle Inspection'}
            </Text>
            <Text style={{ fontSize: 12, color: secondaryInk }}>
              Plate: <Text code>{vehicle?.plateNumber || 'N/A'}</Text>
            </Text>
          </div>
        );
      },
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (type: InspectionListItem['type']) => (
        <Tag
          style={{
            backgroundColor: ROUTIC_COLORS.DEEP_NAVY,
            color: ROUTIC_COLORS.WARM_PARCHMENT,
            border: 'none',
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          {type}
        </Tag>
      ),
    },
    {
      title: 'Submitted By',
      key: 'actor',
      render: (_: unknown, r: InspectionListItem) => {
        const actor =
          r.actorUserId && typeof r.actorUserId === 'object' ? r.actorUserId : null;
        const name = actor
          ? `${actor.firstName || ''} ${actor.lastName || ''}`.trim() || actor.email
          : 'Participant';
        return <Text style={{ color: primaryInk }}>{name}</Text>;
      },
    },
    {
      title: 'Odometer / Fuel',
      key: 'metrics',
      render: (_: unknown, r: InspectionListItem) => (
        <div>
          <Text className="routic-numeral" style={{ color: primaryInk, display: 'block' }}>
            {r.odometerKm?.toLocaleString() ?? 0} km
          </Text>
          <Text style={{ fontSize: 12, color: secondaryInk }}>Fuel: {r.fuelLevel}</Text>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (st: InspectionListItem['status'], r: InspectionListItem) => (
        <div>
          {getStatusTag(st)}
          {r.disputeReason && (
            <div style={{ fontSize: 11, color: ROUTIC_COLORS.BRIGHT_ORANGE, marginTop: 4 }}>
              {r.disputeReason}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Submitted At',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      render: (d: string) => (
        <Text className="routic-numeral" style={{ color: secondaryInk, whiteSpace: 'nowrap' }}>
          {dayjs(d).format('YYYY-MM-DD HH:mm')}
        </Text>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      align: 'right' as const,
      render: (_: unknown, record: InspectionListItem) => {
        const rentalId =
          record.rentalId && typeof record.rentalId === 'object'
            ? record.rentalId._id
            : record.rentalId;
        return (
          <Button
            type="primary"
            size="small"
            icon={<EyeOutlined />}
            disabled={!rentalId}
            onClick={() => navigate(`/inspections/${rentalId}`)}
            style={{
              backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            Compare Pickup / Return
          </Button>
        );
      },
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
            Phase 7 Active — Condition &amp; Completion
          </span>
          <Title level={2} style={{ margin: '0 0 6px 0', color: primaryInk }}>
            Vehicle Inspections &amp; Completion Review
          </Title>
          <Paragraph className="routic-prose" style={{ color: secondaryInk, fontSize: 14, margin: 0 }}>
            Audit pickup and return condition reports, odometer/fuel readings, immutable
            photographic evidence, and disputed return claims.
          </Paragraph>
        </div>

        <Button
          icon={<ReloadOutlined />}
          onClick={() => fetchInspections()}
          loading={loading}
          style={{
            borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
            color: primaryInk,
          }}
        >
          Refresh Queue
        </Button>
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
              value={typeFilter}
              onChange={(val) => {
                setTypeFilter(val);
                setPage(1);
              }}
              style={{ width: isMobile ? '100%' : 180, minWidth: 150 }}
              options={[
                { label: 'All Types', value: 'ALL' },
                { label: 'Pickup', value: 'PICKUP' },
                { label: 'Return', value: 'RETURN' },
              ]}
            />
            <Select
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              style={{ width: isMobile ? '100%' : 190, minWidth: 160 }}
              options={[
                { label: 'All Statuses', value: 'ALL' },
                { label: 'Submitted', value: 'SUBMITTED' },
                { label: 'Confirmed', value: 'CONFIRMED' },
                { label: 'Disputed', value: 'DISPUTED' },
              ]}
            />
          </Space>

          <Text className="routic-numeral" style={{ color: secondaryInk, fontSize: 13 }}>
            Total: <Text strong style={{ color: primaryInk }}>{total}</Text> inspections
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
                <SafetyCertificateOutlined
                  style={{ fontSize: 38, color: ROUTIC_COLORS.MUTED_BLUE_GRAY, marginBottom: 12 }}
                />
                <br />
                <Text className="routic-serif-italic" style={{ color: secondaryInk, fontSize: 15 }}>
                  No inspections found matching the current filters.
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
