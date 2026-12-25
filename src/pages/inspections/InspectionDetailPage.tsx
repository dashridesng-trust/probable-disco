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
  Image,
  Alert,
  App,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

const { Title, Text } = Typography;

export const InspectionDetailPage: React.FC = () => {
  const { id: rentalId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { mode } = useRouticTheme();
  const { message } = App.useApp();
  const isLight = mode === 'light';

  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const subSurface = isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  const [loading, setLoading] = useState(true);
  const [inspections, setInspections] = useState<any[]>([]);
  const [evidence, setEvidence] = useState<any[]>([]);

  const fetchDetail = useCallback(async () => {
    if (!rentalId) return;
    setLoading(true);
    try {
      const res = await apiClient.get(`/inspections/${rentalId}`);
      const payload = res.data?.data ?? res.data;
      setInspections(Array.isArray(payload?.inspections) ? payload.inspections : []);
      setEvidence(Array.isArray(payload?.evidence) ? payload.evidence : []);
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to load inspection comparison';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [rentalId, message]);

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

  const pickup = inspections.find((i) => i.type === 'PICKUP');
  const ret = inspections.find((i) => i.type === 'RETURN');

  const renderInspectionCard = (title: string, record: any) => (
    <Card
      title={<span style={{ color: primaryInk }}>{title}</span>}
      variant="outlined"
      style={{
        borderRadius: 12,
        backgroundColor: cardSurface,
        borderColor: cardBorder,
        height: '100%',
      }}
    >
      {!record ? (
        <Text className="routic-serif-italic" style={{ color: secondaryInk }}>
          Not submitted yet.
        </Text>
      ) : (
        <>
          {record.status === 'DISPUTED' && (
            <Alert
              type="error"
              showIcon
              icon={<ExclamationCircleOutlined />}
              style={{ marginBottom: 14, borderRadius: 8 }}
              message="Return Inspection Disputed"
              description={record.disputeReason || 'No dispute reason recorded.'}
            />
          )}

          <Descriptions column={1} size="small" style={{ marginBottom: 16 }}>
            <Descriptions.Item label="Status">
              <Tag
                style={{
                  backgroundColor:
                    record.status === 'CONFIRMED'
                      ? ROUTIC_COLORS.ROYAL_NAVY
                      : record.status === 'DISPUTED'
                      ? ROUTIC_COLORS.BRIGHT_ORANGE
                      : ROUTIC_COLORS.GOLDEN_AMBER,
                  color:
                    record.status === 'SUBMITTED'
                      ? ROUTIC_COLORS.CHARCOAL_INK
                      : ROUTIC_COLORS.WARM_PARCHMENT,
                  border: 'none',
                  fontWeight: 600,
                }}
              >
                {record.status}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Odometer">
              <span className="routic-numeral">{record.odometerKm?.toLocaleString()} km</span>
            </Descriptions.Item>
            <Descriptions.Item label="Fuel Level">{record.fuelLevel}</Descriptions.Item>
            <Descriptions.Item label="Interior Condition">
              {record.interiorCondition}
            </Descriptions.Item>
            <Descriptions.Item label="Exterior Condition">
              {record.exteriorCondition}
            </Descriptions.Item>
            {record.damageNotes && (
              <Descriptions.Item label="Damage Notes">
                <Text style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }}>{record.damageNotes}</Text>
              </Descriptions.Item>
            )}
            <Descriptions.Item label="Owner Confirmation">
              {record.confirmedByOwnerAt ? (
                <Tag icon={<CheckCircleOutlined />} color="success">
                  {dayjs(record.confirmedByOwnerAt).format('YYYY-MM-DD HH:mm')}
                </Tag>
              ) : (
                <Tag icon={<ClockCircleOutlined />}>Pending</Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="Renter Confirmation">
              {record.confirmedByRenterAt ? (
                <Tag icon={<CheckCircleOutlined />} color="success">
                  {dayjs(record.confirmedByRenterAt).format('YYYY-MM-DD HH:mm')}
                </Tag>
              ) : (
                <Tag icon={<ClockCircleOutlined />}>Pending</Tag>
              )}
            </Descriptions.Item>
          </Descriptions>

          <Row gutter={[12, 12]}>
            {(record.photos || []).map((photo: any, idx: number) => (
              <Col xs={12} key={photo._id || idx}>
                <Card
                  size="small"
                  variant="outlined"
                  style={{
                    borderRadius: 8,
                    backgroundColor: subSurface,
                    borderColor: cardBorder,
                  }}
                >
                  <Tag
                    style={{
                      marginBottom: 6,
                      backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                      color: ROUTIC_COLORS.WARM_PARCHMENT,
                      border: 'none',
                      fontSize: 10,
                    }}
                  >
                    {photo.category}
                  </Tag>
                  <Image
                    src={photo.url}
                    alt={photo.category}
                    style={{ width: '100%', height: 120, objectFit: 'cover', borderRadius: 6 }}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </>
      )}
    </Card>
  );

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
            onClick={() => navigate('/inspections')}
            size="small"
            style={{
              marginBottom: 10,
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Back to Inspections Queue
          </Button>
          <div>
            <span className="routic-eyebrow" style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }}>
              Pickup vs Return Comparison — Rental #{rentalId}
            </span>
            <Title level={2} style={{ margin: '4px 0 0 0', color: primaryInk }}>
              Condition &amp; Completion Comparison
            </Title>
          </div>
        </div>

        <Space>
          <Button
            onClick={() => navigate(`/rentals/${rentalId}`)}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            View Linked Rental
          </Button>
        </Space>
      </div>

      <Row gutter={[20, 20]}>
        <Col xs={24} lg={12}>
          {renderInspectionCard('Pickup Inspection (Before)', pickup)}
        </Col>
        <Col xs={24} lg={12}>
          {renderInspectionCard('Return Inspection (After)', ret)}
        </Col>
      </Row>

      {evidence.length > 0 && (
        <Card
          title={
            <span style={{ color: primaryInk }}>
              Immutable Append-Only Evidence Ledger ({evidence.length} Files)
            </span>
          }
          variant="outlined"
          style={{
            borderRadius: 12,
            backgroundColor: cardSurface,
            borderColor: cardBorder,
            marginTop: 20,
          }}
        >
          <Row gutter={[12, 12]}>
            {evidence.map((item: any, idx: number) => (
              <Col xs={12} sm={8} md={6} key={item._id || idx}>
                <Card
                  size="small"
                  variant="outlined"
                  style={{ borderRadius: 8, backgroundColor: subSurface, borderColor: cardBorder }}
                >
                  <Tag style={{ marginBottom: 6, fontSize: 10 }}>
                    {item.inspectionType} · {item.category}
                  </Tag>
                  <Image
                    src={item.url}
                    alt={item.category}
                    style={{ width: '100%', height: 110, objectFit: 'cover', borderRadius: 6 }}
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </Card>
      )}
    </div>
  );
};
