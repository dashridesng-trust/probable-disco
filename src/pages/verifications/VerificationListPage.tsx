import React, { useState, useEffect, useCallback } from 'react';
import {
  Table,
  Card,
  Tag,
  Button,
  Space,
  Select,
  Typography,
  Radio,
  Pagination,
  App,
  Grid,
} from 'antd';
import {
  EyeOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
  CarOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

const { Title, Text, Paragraph } = Typography;
const { useBreakpoint } = Grid;

export interface VerificationItem {
  _id: string;
  userId: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
  } | string;
  targetType: 'USER' | 'VEHICLE';
  vehicleId?: {
    _id: string;
    specs: {
      make: string;
      model: string;
      year: number;
    };
    plateNumber: string;
  } | string;
  applicantType: 'INDIVIDUAL' | 'CORPORATE';
  status:
    | 'NOT_STARTED'
    | 'PENDING'
    | 'APPROVED'
    | 'REJECTED'
    | 'RETRY_REQUIRED'
    | 'EXPIRED'
    | 'REVERIFICATION_REQUIRED';
  documents: Array<{
    type: string;
    url: string;
    uploadedAt: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export const VerificationListPage: React.FC = () => {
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
  const [data, setData] = useState<VerificationItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [targetType, setTargetType] = useState<'ALL' | 'USER' | 'VEHICLE'>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  const fetchCases = useCallback(async () => {
    setLoading(true);
    try {
      const params: Record<string, string | number> = {
        page,
        limit,
      };
      if (targetType !== 'ALL') {
        params['targetType'] = targetType;
      }
      if (statusFilter !== 'ALL') {
        params['status'] = statusFilter;
      }

      const res = await apiClient.get('/verifications', { params });
      if (res.data?.success) {
        const rows = res.data.cases ?? res.data.data ?? [];
        setData(Array.isArray(rows) ? rows : []);
        setTotal(res.data.total ?? rows.length ?? 0);
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to load verification queue';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [page, limit, targetType, statusFilter, message]);

  useEffect(() => {
    fetchCases();
  }, [fetchCases]);

  const getStatusTag = (status: VerificationItem['status']) => {
    switch (status) {
      case 'APPROVED':
        return (
          <Tag
            style={{
              backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              border: 'none',
              fontWeight: 600,
            }}
          >
            APPROVED
          </Tag>
        );
      case 'PENDING':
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
            REJECTED
          </Tag>
        );
      case 'RETRY_REQUIRED':
        return (
          <Tag
            style={{
              backgroundColor: ROUTIC_COLORS.MUTED_LAVENDER,
              color: ROUTIC_COLORS.DEEP_NAVY,
              border: 'none',
              fontWeight: 600,
            }}
          >
            RETRY REQUIRED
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
      title: 'Target Type',
      dataIndex: 'targetType',
      key: 'targetType',
      render: (val: string) => (
        <Space direction="horizontal" size={8}>
          {val === 'USER' ? (
            <UserOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
          ) : (
            <CarOutlined style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }} />
          )}
          <Text strong style={{ color: primaryInk }}>
            {val}
          </Text>
        </Space>
      ),
    },
    {
      title: 'Applicant',
      key: 'applicant',
      render: (_: unknown, record: VerificationItem) => {
        const applicant =
          record.userId && typeof record.userId === 'object' ? record.userId : null;
        return (
          <div>
            <Text strong style={{ color: primaryInk, display: 'block' }}>
              {applicant
                ? `${applicant.firstName || ''} ${applicant.lastName || ''}`.trim() ||
                  applicant.email ||
                  'Registered User'
                : 'Registered User'}
            </Text>
            <Text style={{ fontSize: 12, color: secondaryInk }}>
              {applicant?.email ? `${applicant.email} — ` : ''}
              {record.applicantType}
            </Text>
          </div>
        );
      },
    },
    {
      title: 'Documents Submitted',
      dataIndex: 'documents',
      key: 'documents',
      render: (docs: VerificationItem['documents']) => (
        <Tag
          style={{
            backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE,
            color: isLight ? ROUTIC_COLORS.DEEP_NAVY : ROUTIC_COLORS.WARM_PARCHMENT,
            border: `1px solid ${cardBorder}`,
            fontWeight: 600,
          }}
        >
          {docs?.length || 0} files
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (st: VerificationItem['status']) => getStatusTag(st),
    },
    {
      title: 'Submitted At',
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
      render: (_: unknown, record: VerificationItem) => (
        <Button
          type="primary"
          size="small"
          icon={<EyeOutlined />}
          onClick={() => navigate(`/verifications/${record._id}`)}
          style={{
            backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
            borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
            color: ROUTIC_COLORS.WARM_PARCHMENT,
            fontWeight: 600,
            whiteSpace: 'nowrap',
          }}
        >
          Inspect &amp; Review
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
            Phase 2 Active — Trust &amp; Safety
          </span>
          <Title
            level={2}
            style={{
              margin: '0 0 6px 0',
              color: primaryInk,
            }}
          >
            Verification Review Queue
          </Title>
          <Paragraph
            className="routic-prose"
            style={{
              color: secondaryInk,
              fontSize: 14,
              margin: 0,
            }}
          >
            Adjudicate member identity dossiers, driver’s licenses, and vehicle compliance
            documentation with full audit traceability.
          </Paragraph>
        </div>

        <Space direction="horizontal" size={12}>
          <Button
            icon={<ReloadOutlined />}
            onClick={() => fetchCases()}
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
        {/* Filters Toolbar */}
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
            <Radio.Group
              value={targetType}
              onChange={(e) => {
                setTargetType(e.target.value);
                setPage(1);
              }}
              buttonStyle="solid"
            >
              <Radio.Button value="ALL">All Targets</Radio.Button>
              <Radio.Button value="USER">
                <UserOutlined /> Users
              </Radio.Button>
              <Radio.Button value="VEHICLE">
                <CarOutlined /> Vehicles
              </Radio.Button>
            </Radio.Group>

            <Select
              value={statusFilter}
              onChange={(val) => {
                setStatusFilter(val);
                setPage(1);
              }}
              style={{ width: isMobile ? '100%' : 190, minWidth: 165 }}
              options={[
                { label: 'All Statuses', value: 'ALL' },
                { label: 'Pending Review', value: 'PENDING' },
                { label: 'Approved', value: 'APPROVED' },
                { label: 'Rejected', value: 'REJECTED' },
                { label: 'Retry Required', value: 'RETRY_REQUIRED' },
              ]}
            />
          </Space>

          <Text className="routic-numeral" style={{ color: secondaryInk, fontSize: 13 }}>
            Total: <Text strong style={{ color: primaryInk }}>{total}</Text> cases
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
                  No verification cases found matching the current filters.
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
