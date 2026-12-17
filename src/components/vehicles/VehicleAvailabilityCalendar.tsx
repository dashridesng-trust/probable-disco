import React, { useEffect, useState, useCallback } from 'react';
import { Calendar, Card, Space, Tag, Typography, Tooltip, Spin, Empty } from 'antd';
import { CalendarOutlined } from '@ant-design/icons';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import isBetween from 'dayjs/plugin/isBetween';
import { useNavigate } from 'react-router-dom';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

dayjs.extend(isBetween);

const { Text } = Typography;

export interface PopulatedBookingRef {
  _id: string;
  status?: string;
  startAt?: string;
  endAt?: string;
  renterUserId?: {
    _id?: string;
    firstName?: string;
    lastName?: string;
    avatarUrl?: string;
  };
}

export interface AvailabilityBlock {
  _id: string;
  startDate: string;
  endDate: string;
  type: 'OWNER_BLOCK' | 'BOOKING_LOCK' | 'MAINTENANCE';
  bookingId?: PopulatedBookingRef | string;
  note?: string;
}

export interface VehicleAvailabilityCalendarProps {
  vehicleId: string;
}

export const VehicleAvailabilityCalendar: React.FC<VehicleAvailabilityCalendarProps> = ({
  vehicleId,
}) => {
  const navigate = useNavigate();
  const { mode } = useRouticTheme();
  const isLight = mode === 'light';

  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const subSurface = isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  const [loading, setLoading] = useState(true);
  const [blocks, setBlocks] = useState<AvailabilityBlock[]>([]);

  const fetchAvailability = useCallback(async () => {
    if (!vehicleId) return;
    setLoading(true);
    try {
      const res = await apiClient.get(`/vehicles/${vehicleId}/availability`);
      const rows = res.data?.data ?? res.data ?? [];
      setBlocks(Array.isArray(rows) ? rows : []);
    } catch {
      setBlocks([]);
    } finally {
      setLoading(false);
    }
  }, [vehicleId]);

  useEffect(() => {
    fetchAvailability();
  }, [fetchAvailability]);

  const getBlocksForDate = (date: Dayjs): AvailabilityBlock[] => {
    const dayStart = date.startOf('day');
    return blocks.filter((b) => {
      const start = dayjs(b.startDate).startOf('day');
      const end = dayjs(b.endDate).startOf('day');
      return dayStart.isBetween(start, end, 'day', '[]');
    });
  };

  const getBlockStyle = (type: AvailabilityBlock['type']) => {
    switch (type) {
      case 'BOOKING_LOCK':
        return {
          bg: ROUTIC_COLORS.BRIGHT_ORANGE,
          fg: ROUTIC_COLORS.WARM_PARCHMENT,
          label: 'Booked',
        };
      case 'MAINTENANCE':
        return {
          bg: ROUTIC_COLORS.GOLDEN_AMBER,
          fg: ROUTIC_COLORS.CHARCOAL_INK,
          label: 'Maintenance',
        };
      case 'OWNER_BLOCK':
      default:
        return {
          bg: ROUTIC_COLORS.ROYAL_NAVY,
          fg: ROUTIC_COLORS.WARM_PARCHMENT,
          label: 'Owner Unavailable',
        };
    }
  };

  const cellRender = (current: Dayjs, info: { type: string; originNode: React.ReactNode }) => {
    if (info.type !== 'date') return info.originNode;

    const matching = getBlocksForDate(current);
    if (matching.length === 0) return null;

    // Prioritize BOOKING_LOCK > MAINTENANCE > OWNER_BLOCK for cell highlight
    const primaryBlock =
      matching.find((b) => b.type === 'BOOKING_LOCK') ||
      matching.find((b) => b.type === 'MAINTENANCE') ||
      matching[0];
    const style = getBlockStyle(primaryBlock.type);

    const tooltipText = matching
      .map((b) => {
        const s = getBlockStyle(b.type);
        const range = `${dayjs(b.startDate).format('MMM D')}–${dayjs(b.endDate).format('MMM D')}`;
        const bookingObj = b.bookingId && typeof b.bookingId === 'object' ? b.bookingId : null;
        const renterName = bookingObj?.renterUserId
          ? `${bookingObj.renterUserId.firstName || ''} ${bookingObj.renterUserId.lastName || ''}`.trim()
          : '';
        const bookingMeta = bookingObj?.status
          ? ` [${bookingObj.status}${renterName ? ` · ${renterName}` : ''}]`
          : '';
        return `${s.label}${bookingMeta} (${range})${b.note ? `: ${b.note}` : ''}`;
      })
      .join(' | ');

    return (
      <Tooltip title={tooltipText}>
        <div
          style={{
            marginTop: 2,
            height: 6,
            borderRadius: 999,
            backgroundColor: style.bg,
          }}
        />
      </Tooltip>
    );
  };

  return (
    <Card
      title={
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 8,
          }}
        >
          <Space>
            <CalendarOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
            <span style={{ color: primaryInk }}>Availability &amp; Booking Calendar</span>
          </Space>
          <Space size={6} wrap>
            <Tag
              style={{
                backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                color: ROUTIC_COLORS.WARM_PARCHMENT,
                border: 'none',
                fontWeight: 600,
                marginInlineEnd: 0,
              }}
            >
              Booked
            </Tag>
            <Tag
              style={{
                backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                color: ROUTIC_COLORS.WARM_PARCHMENT,
                border: 'none',
                fontWeight: 600,
                marginInlineEnd: 0,
              }}
            >
              Owner Unavailable
            </Tag>
            <Tag
              style={{
                backgroundColor: ROUTIC_COLORS.GOLDEN_AMBER,
                color: ROUTIC_COLORS.CHARCOAL_INK,
                border: 'none',
                fontWeight: 600,
                marginInlineEnd: 0,
              }}
            >
              Maintenance
            </Tag>
          </Space>
        </div>
      }
      variant="outlined"
      style={{
        borderRadius: 12,
        backgroundColor: cardSurface,
        borderColor: cardBorder,
        marginTop: 20,
      }}
    >
      {loading ? (
        <div style={{ padding: 36, textAlign: 'center' }}>
          <Spin />
        </div>
      ) : (
        <>
          <div
            style={{
              borderRadius: 10,
              overflow: 'hidden',
              border: `1px solid ${cardBorder}`,
              backgroundColor: subSurface,
              padding: 8,
            }}
          >
            <Calendar fullscreen={false} cellRender={cellRender} />
          </div>

          <div style={{ marginTop: 16 }}>
            <Text className="routic-eyebrow" style={{ color: secondaryInk, marginBottom: 8 }}>
              Scheduled Blocks &amp; Bookings ({blocks.length})
            </Text>

            {blocks.length === 0 ? (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={
                  <Text className="routic-serif-italic" style={{ color: secondaryInk }}>
                    No unavailable dates or active bookings recorded.
                  </Text>
                }
              />
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 8 }}>
                {blocks.map((block) => {
                  const st = getBlockStyle(block.type);
                  const bookingObj =
                    block.bookingId && typeof block.bookingId === 'object'
                      ? block.bookingId
                      : null;
                  const bookingIdStr = bookingObj ? bookingObj._id : (block.bookingId as string | undefined);
                  const renterName = bookingObj?.renterUserId
                    ? `${bookingObj.renterUserId.firstName || ''} ${bookingObj.renterUserId.lastName || ''}`.trim()
                    : '';

                  return (
                    <div
                      key={block._id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 8,
                        padding: '8px 12px',
                        borderRadius: 8,
                        backgroundColor: subSurface,
                        border: `1px solid ${cardBorder}`,
                      }}
                    >
                      <Space size={8} wrap>
                        <Tag
                          style={{
                            backgroundColor: st.bg,
                            color: st.fg,
                            border: 'none',
                            fontWeight: 600,
                            marginInlineEnd: 0,
                          }}
                        >
                          {bookingObj?.status ? `${st.label} · ${bookingObj.status}` : st.label}
                        </Tag>
                        <Text className="routic-numeral" style={{ color: primaryInk, fontWeight: 500 }}>
                          {dayjs(block.startDate).format('MMM D, YYYY')} —{' '}
                          {dayjs(block.endDate).format('MMM D, YYYY')}
                        </Text>
                        {renterName && (
                          <Text strong style={{ fontSize: 12, color: primaryInk }}>
                            · {renterName}
                          </Text>
                        )}
                        {block.note && (
                          <Text style={{ fontSize: 12, color: secondaryInk }}>
                            ({block.note})
                          </Text>
                        )}
                      </Space>

                      {bookingIdStr && (
                        <a
                          onClick={() => navigate(`/bookings/${bookingIdStr}`)}
                          style={{
                            fontSize: 12,
                            fontWeight: 600,
                            color: ROUTIC_COLORS.BRIGHT_ORANGE,
                          }}
                        >
                          View Booking
                        </a>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}
    </Card>
  );
};
