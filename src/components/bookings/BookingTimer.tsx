import React, { useEffect, useMemo, useState } from 'react';
import { Progress, Space, Tag, Typography } from 'antd';
import {
  ClockCircleOutlined,
  CheckCircleOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

const { Text } = Typography;

export interface BookingTimerInfo {
  activeTimer: 'HOST_RESPONSE' | 'PAYMENT' | null;
  serverTime: string;
  deadlineAt: string | null;
  totalWindowSeconds: number;
  remainingSeconds: number;
  formattedRemaining: string;
  isExpired: boolean;
}

export interface BookingTimerProps {
  status: string;
  timers?: BookingTimerInfo | null;
  responseDeadline?: string;
  paymentDeadline?: string;
  variant?: 'compact' | 'detailed';
}

function formatHms(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  return [hours, minutes, seconds].map((v) => String(v).padStart(2, '0')).join(':');
}

export const BookingTimer: React.FC<BookingTimerProps> = ({
  status,
  timers,
  responseDeadline,
  paymentDeadline,
  variant = 'compact',
}) => {
  const { mode } = useRouticTheme();
  const isLight = mode === 'light';
  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;

  // Derive normalized timer info (prefer server-computed `timers`, fallback to deadlines)
  const resolvedTimer = useMemo<BookingTimerInfo>(() => {
    if (timers) return timers;

    const nowMs = Date.now();
    let activeTimer: BookingTimerInfo['activeTimer'] = null;
    let deadlineStr: string | null = null;
    let totalWindowSeconds = 0;

    if (status === 'REQUESTED' && responseDeadline) {
      activeTimer = 'HOST_RESPONSE';
      deadlineStr = responseDeadline;
      totalWindowSeconds = 24 * 3600;
    } else if ((status === 'PAYMENT_PENDING' || status === 'APPROVED') && paymentDeadline) {
      activeTimer = 'PAYMENT';
      deadlineStr = paymentDeadline;
      totalWindowSeconds = 2 * 3600;
    }

    if (!activeTimer || !deadlineStr) {
      return {
        activeTimer: null,
        serverTime: new Date(nowMs).toISOString(),
        deadlineAt: null,
        totalWindowSeconds: 0,
        remainingSeconds: 0,
        formattedRemaining: '00:00:00',
        isExpired: status === 'EXPIRED',
      };
    }

    const remainingSeconds = Math.max(
      0,
      Math.floor((new Date(deadlineStr).getTime() - nowMs) / 1000),
    );
    return {
      activeTimer,
      serverTime: new Date(nowMs).toISOString(),
      deadlineAt: deadlineStr,
      totalWindowSeconds,
      remainingSeconds,
      formattedRemaining: formatHms(remainingSeconds),
      isExpired: remainingSeconds === 0,
    };
  }, [timers, status, responseDeadline, paymentDeadline]);

  // Keep live countdown synchronized with serverTime
  const [nowTick, setNowTick] = useState(() => Date.now());
  const serverOffsetMs = useMemo(() => {
    if (!resolvedTimer.serverTime) return 0;
    return new Date(resolvedTimer.serverTime).getTime() - Date.now();
  }, [resolvedTimer.serverTime]);

  useEffect(() => {
    if (!resolvedTimer.activeTimer || !resolvedTimer.deadlineAt) return;
    const interval = window.setInterval(() => {
      setNowTick(Date.now());
    }, 1000);
    return () => window.clearInterval(interval);
  }, [resolvedTimer.activeTimer, resolvedTimer.deadlineAt]);

  const liveRemainingSeconds = useMemo(() => {
    if (!resolvedTimer.activeTimer || !resolvedTimer.deadlineAt) return 0;
    const deadlineMs = new Date(resolvedTimer.deadlineAt).getTime();
    const serverNowMs = nowTick + serverOffsetMs;
    return Math.max(0, Math.floor((deadlineMs - serverNowMs) / 1000));
  }, [resolvedTimer.activeTimer, resolvedTimer.deadlineAt, nowTick, serverOffsetMs]);

  const isExpired =
    resolvedTimer.isExpired ||
    (resolvedTimer.activeTimer !== null && liveRemainingSeconds === 0);

  const formatted = resolvedTimer.activeTimer
    ? formatHms(liveRemainingSeconds)
    : resolvedTimer.formattedRemaining;

  // Inactive / terminal states
  if (!resolvedTimer.activeTimer) {
    if (status === 'EXPIRED' || isExpired) {
      return (
        <Tag
          icon={<ExclamationCircleOutlined />}
          style={{
            backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
            color: ROUTIC_COLORS.WARM_PARCHMENT,
            border: 'none',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            marginInlineEnd: 0,
          }}
        >
          Expired (00:00:00)
        </Tag>
      );
    }

    if (variant === 'compact') {
      return (
        <Text style={{ fontSize: 12, color: secondaryInk, whiteSpace: 'nowrap' }}>
          {status === 'CONFIRMED' || status === 'COMPLETED' ? (
            <Space size={4}>
              <CheckCircleOutlined style={{ color: ROUTIC_COLORS.ROYAL_NAVY }} />
              <span>Cleared</span>
            </Space>
          ) : (
            '—'
          )}
        </Text>
      );
    }

    return (
      <Text className="routic-serif-italic" style={{ color: secondaryInk, fontSize: 13 }}>
        No active SLA countdown for status {status}.
      </Text>
    );
  }

  const timerLabel =
    resolvedTimer.activeTimer === 'HOST_RESPONSE'
      ? 'Host Response Window (24h)'
      : 'Renter Payment Window (2h)';
  const shortLabel =
    resolvedTimer.activeTimer === 'HOST_RESPONSE' ? 'Host SLA' : 'Payment SLA';

  const isUrgent =
    isExpired ||
    (resolvedTimer.activeTimer === 'HOST_RESPONSE'
      ? liveRemainingSeconds < 3600
      : liveRemainingSeconds < 900);

  const accentColor = isUrgent ? ROUTIC_COLORS.BRIGHT_ORANGE : ROUTIC_COLORS.GOLDEN_AMBER;
  const percentRemaining =
    resolvedTimer.totalWindowSeconds > 0
      ? Math.min(
          100,
          Math.max(0, Math.round((liveRemainingSeconds / resolvedTimer.totalWindowSeconds) * 100)),
        )
      : 0;

  if (variant === 'compact') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Space size={6} align="center">
          <Tag
            icon={isExpired ? <ExclamationCircleOutlined /> : <ClockCircleOutlined />}
            className="routic-numeral"
            style={{
              backgroundColor: isUrgent
                ? ROUTIC_COLORS.BRIGHT_ORANGE
                : ROUTIC_COLORS.GOLDEN_AMBER,
              color: isUrgent ? ROUTIC_COLORS.WARM_PARCHMENT : ROUTIC_COLORS.CHARCOAL_INK,
              border: 'none',
              fontWeight: 700,
              whiteSpace: 'nowrap',
              marginInlineEnd: 0,
            }}
          >
            {isExpired ? '00:00:00 (Expired)' : formatted}
          </Tag>
        </Space>
        <Text style={{ fontSize: 11, color: secondaryInk, whiteSpace: 'nowrap' }}>
          {shortLabel}
        </Text>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <Space size={8}>
          <ClockCircleOutlined style={{ color: accentColor }} />
          <Text strong style={{ color: primaryInk }}>
            {timerLabel}
          </Text>
        </Space>
        <Tag
          className="routic-numeral"
          style={{
            backgroundColor: isUrgent
              ? ROUTIC_COLORS.BRIGHT_ORANGE
              : ROUTIC_COLORS.GOLDEN_AMBER,
            color: isUrgent ? ROUTIC_COLORS.WARM_PARCHMENT : ROUTIC_COLORS.CHARCOAL_INK,
            border: 'none',
            fontWeight: 700,
            fontSize: 14,
            padding: '2px 10px',
            marginInlineEnd: 0,
          }}
        >
          {isExpired ? '00:00:00 — EXPIRED' : formatted}
        </Tag>
      </div>

      <Progress
        percent={percentRemaining}
        showInfo={false}
        strokeColor={accentColor}
        trailColor={isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.MIDNIGHT_BLUE}
        size="small"
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
          fontSize: 12,
          color: secondaryInk,
        }}
      >
        <span>
          Deadline:{' '}
          <Text className="routic-numeral" style={{ color: primaryInk, fontSize: 12 }}>
            {resolvedTimer.deadlineAt
              ? dayjs(resolvedTimer.deadlineAt).format('YYYY-MM-DD HH:mm:ss')
              : '—'}
          </Text>
        </span>
        <span className="routic-numeral">
          {liveRemainingSeconds.toLocaleString()}s remaining
        </span>
      </div>
    </div>
  );
};
