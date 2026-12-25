import React from 'react';
import { Row, Col, Card, Statistic, Tag, Typography, Button, Space, Alert, Divider } from 'antd';
import {
  SafetyCertificateOutlined,
  CarOutlined,
  CalendarOutlined,
  ArrowRightOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';
import { ROUTIC_FONTS } from '../../theme/antdTheme';

const { Title, Text, Paragraph } = Typography;

const ROADMAP_MODULES = [
  { phase: 'P2', title: 'Verification Queue', path: '/verifications', live: true },
  { phase: 'P3', title: 'Vehicles & Listings', path: '/vehicles', live: true },
  { phase: 'P4', title: 'Bookings Management', path: '/bookings', live: true },
  { phase: 'P5', title: 'Financial Oversight', path: '/finance', live: true },
  { phase: 'P6', title: 'Active Rentals', path: '/rentals', live: true },
  { phase: 'P7', title: 'Condition Inspections', path: '/inspections', live: true },
  { phase: 'P8', title: 'Host Payouts', path: '/payouts', live: false },
  { phase: 'P9', title: 'Chat Moderation', path: '/messages', live: false },
  { phase: 'P10', title: 'Incidents & Disputes', path: '/cases', live: false },
  { phase: 'P11', title: 'Review Moderation', path: '/reviews', live: false },
  { phase: 'P12', title: 'Broadcast Dispatch', path: '/notifications', live: false },
  { phase: 'P13', title: 'User Directory', path: '/users', live: false },
  { phase: 'P14', title: 'Audit & Reports', path: '/audit-logs', live: false },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { mode } = useRouticTheme();
  const isLight = mode === 'light';

  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;
  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;

  return (
    <div style={{ maxWidth: 1360, margin: '0 auto' }}>
      {/* Editorial Masthead */}
      <div
        style={{
          marginBottom: 28,
          paddingBottom: 24,
          borderBottom: `1px solid ${cardBorder}`,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
          gap: 20,
        }}
      >
        <div>
          <span
            className="routic-eyebrow"
            style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, marginBottom: 8 }}
          >
            Routic Marketplace Governance
          </span>
          <Title level={1} style={{ margin: '0 0 10px 0', color: primaryInk }}>
            Operations Control Center
          </Title>
          <Paragraph className="routic-prose" style={{ margin: 0, color: secondaryInk, fontSize: 15 }}>
            Adjudicate member identity dossiers, inspect vehicle listings, and oversee
            marketplace bookings—strictly aligned with active Routic backend services.
          </Paragraph>
        </div>

        <Space size={12} wrap>
          <Button
            type="default"
            size="large"
            onClick={() => navigate('/bookings')}
            style={{
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Bookings Ledger
          </Button>
          <Button
            type="primary"
            size="large"
            onClick={() => navigate('/verifications')}
            style={{
              backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              fontWeight: 600,
            }}
          >
            Open Verification Desk <ArrowRightOutlined />
          </Button>
        </Space>
      </div>

      {/* System Status Banner */}
      <Alert
        message={
          <span
            style={{
              fontFamily: ROUTIC_FONTS.DISPLAY,
              fontWeight: 600,
              fontSize: 15,
              color: primaryInk,
            }}
          >
            Backend Phases 2–7 Active — Live Integration
          </span>
        }
        description={
          <span style={{ color: secondaryInk }}>
            Verification Queue (Phase 2), Vehicles &amp; Listings (Phase 3), Bookings
            Management (Phase 4), Payments Oversight (Phase 5), Active Rentals (Phase 6),
            and Condition Inspections (Phase 7) are connected to live NestJS endpoints.
            Downstream modules—Payouts, Moderation, and Disputes—remain gated until their
            backend services deploy.
          </span>
        }
        type="info"
        showIcon
        icon={<InfoCircleOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />}
        style={{
          marginBottom: 28,
          backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE,
          borderColor: cardBorder,
          borderLeft: `4px solid ${ROUTIC_COLORS.BRIGHT_ORANGE}`,
          borderRadius: 10,
          padding: '14px 18px',
        }}
      />

      {/* KPI Statistic Cards */}
      <Row gutter={[20, 20]} style={{ marginBottom: 28 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="outlined"
            className="routic-editorial-card"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              borderTop: `3px solid ${ROUTIC_COLORS.BRIGHT_ORANGE}`,
            }}
          >
            <Statistic
              title={
                <span className="routic-eyebrow" style={{ color: secondaryInk }}>
                  Pending Verifications
                </span>
              }
              value="Actionable"
              valueStyle={{
                color: ROUTIC_COLORS.BRIGHT_ORANGE,
                fontWeight: 600,
                fontSize: 26,
                marginTop: 6,
              }}
              prefix={<SafetyCertificateOutlined />}
            />
            <div
              style={{
                marginTop: 16,
                paddingTop: 12,
                borderTop: `1px solid ${cardBorder}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Tag
                style={{
                  backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE,
                  color: ROUTIC_COLORS.GOLDEN_AMBER,
                  border: 'none',
                  fontWeight: 600,
                }}
              >
                P2 Queue Ready
              </Tag>
              <Button
                type="link"
                size="small"
                onClick={() => navigate('/verifications')}
                style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, padding: 0, fontWeight: 600 }}
              >
                Inspect <ArrowRightOutlined />
              </Button>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="outlined"
            className="routic-editorial-card"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              borderTop: `3px solid ${ROUTIC_COLORS.GOLDEN_AMBER}`,
            }}
          >
            <Statistic
              title={
                <span className="routic-eyebrow" style={{ color: secondaryInk }}>
                  Vehicles Under Review
                </span>
              }
              value="Live Supply"
              valueStyle={{
                color: ROUTIC_COLORS.GOLDEN_AMBER,
                fontWeight: 600,
                fontSize: 26,
                marginTop: 6,
              }}
              prefix={<CarOutlined />}
            />
            <div
              style={{
                marginTop: 16,
                paddingTop: 12,
                borderTop: `1px solid ${cardBorder}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Tag
                style={{
                  backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE,
                  color: isLight ? ROUTIC_COLORS.DEEP_NAVY : ROUTIC_COLORS.MUTED_LAVENDER,
                  border: 'none',
                  fontWeight: 600,
                }}
              >
                P3 Queue Ready
              </Tag>
              <Button
                type="link"
                size="small"
                onClick={() => navigate('/vehicles')}
                style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, padding: 0, fontWeight: 600 }}
              >
                Inspect <ArrowRightOutlined />
              </Button>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="outlined"
            className="routic-editorial-card"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              borderTop: `3px solid ${ROUTIC_COLORS.ROYAL_NAVY}`,
            }}
          >
            <Statistic
              title={
                <span className="routic-eyebrow" style={{ color: secondaryInk }}>
                  Bookings Pipeline
                </span>
              }
              value="Active"
              valueStyle={{
                color: isLight ? ROUTIC_COLORS.ROYAL_NAVY : ROUTIC_COLORS.WARM_PARCHMENT,
                fontWeight: 600,
                fontSize: 26,
                marginTop: 6,
              }}
              prefix={<CalendarOutlined />}
            />
            <div
              style={{
                marginTop: 16,
                paddingTop: 12,
                borderTop: `1px solid ${cardBorder}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Tag
                style={{
                  backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE,
                  color: ROUTIC_COLORS.BRIGHT_ORANGE,
                  border: 'none',
                  fontWeight: 600,
                }}
              >
                P4 Queue Ready
              </Tag>
              <Button
                type="link"
                size="small"
                onClick={() => navigate('/bookings')}
                style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, padding: 0, fontWeight: 600 }}
              >
                Inspect <ArrowRightOutlined />
              </Button>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.DEEP_NAVY,
              borderColor: cardBorder,
              borderTop: `3px solid ${ROUTIC_COLORS.SLATE_GRAY}`,
              opacity: 0.9,
            }}
          >
            <Statistic
              title={
                <span className="routic-eyebrow" style={{ color: secondaryInk }}>
                  Finance &amp; Payouts
                </span>
              }
              value="Read-Only"
              valueStyle={{
                color: ROUTIC_COLORS.ROYAL_NAVY,
                fontWeight: 600,
                fontSize: 26,
                marginTop: 6,
              }}
              prefix={<CheckCircleOutlined />}
            />
            <div
              style={{
                marginTop: 16,
                paddingTop: 12,
                borderTop: `1px solid ${cardBorder}`,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Tag
                style={{
                  backgroundColor: isLight ? ROUTIC_COLORS.WARM_PARCHMENT : ROUTIC_COLORS.MIDNIGHT_BLUE,
                  color: ROUTIC_COLORS.BRIGHT_ORANGE,
                  border: 'none',
                  fontWeight: 600,
                }}
              >
                P5 Oversight Live
              </Tag>
              <Button
                type="link"
                size="small"
                onClick={() => navigate('/finance')}
                style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, padding: 0, fontWeight: 600 }}
              >
                Inspect <ArrowRightOutlined />
              </Button>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Operational Review Desks */}
      <Row gutter={[20, 20]} style={{ marginBottom: 28 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="outlined"
            className="routic-editorial-card"
            title={
              <Space>
                <SafetyCertificateOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
                <span style={{ color: primaryInk }}>Phase 2 — Verifications</span>
              </Space>
            }
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              height: '100%',
            }}
            extra={
              <Button
                type="primary"
                size="small"
                onClick={() => navigate('/verifications')}
                style={{
                  backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                  borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                }}
              >
                Open
              </Button>
            }
          >
            <Paragraph className="routic-prose" style={{ color: secondaryInk, fontSize: 13.5, marginBottom: 0 }}>
              Review renter and host identity dossiers—NIN slips, selfies, driver’s licenses,
              and GPS pins—with per-document error flagging and locked approvals.
            </Paragraph>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="outlined"
            className="routic-editorial-card"
            title={
              <Space>
                <CarOutlined style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }} />
                <span style={{ color: primaryInk }}>Phase 3 — Vehicles</span>
              </Space>
            }
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              height: '100%',
            }}
            extra={
              <Button
                type="primary"
                size="small"
                onClick={() => navigate('/vehicles')}
                style={{
                  backgroundColor: ROUTIC_COLORS.DEEP_NAVY,
                  borderColor: ROUTIC_COLORS.ROYAL_NAVY,
                  color: ROUTIC_COLORS.WARM_PARCHMENT,
                }}
              >
                Open
              </Button>
            }
          >
            <Paragraph className="routic-prose" style={{ color: secondaryInk, fontSize: 13.5, marginBottom: 0 }}>
              Adjudicate host vehicle submissions, inspect photo galleries, verify daily
              tariffs in NGN, and assign security deposit amounts.
            </Paragraph>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="outlined"
            className="routic-editorial-card"
            title={
              <Space>
                <CalendarOutlined style={{ color: ROUTIC_COLORS.ROYAL_NAVY }} />
                <span style={{ color: primaryInk }}>Phase 4 — Bookings</span>
              </Space>
            }
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              height: '100%',
            }}
            extra={
              <Button
                type="primary"
                size="small"
                onClick={() => navigate('/bookings')}
                style={{
                  backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                  borderColor: ROUTIC_COLORS.ROYAL_NAVY,
                  color: ROUTIC_COLORS.WARM_PARCHMENT,
                }}
              >
                Open
              </Button>
            }
          >
            <Paragraph className="routic-prose" style={{ color: secondaryInk, fontSize: 13.5, marginBottom: 0 }}>
              Inspect platform booking lifecycles, live SLA timers, itemized NGN price
              snapshots, and execute reason-captured cancellations.
            </Paragraph>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            variant="outlined"
            className="routic-editorial-card"
            title={
              <Space>
                <CheckCircleOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
                <span style={{ color: primaryInk }}>Phase 5 — Payments</span>
              </Space>
            }
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              height: '100%',
            }}
            extra={
              <Button
                type="primary"
                size="small"
                onClick={() => navigate('/finance')}
                style={{
                  backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                  borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                  color: ROUTIC_COLORS.WARM_PARCHMENT,
                }}
              >
                Open
              </Button>
            }
          >
            <Paragraph className="routic-prose" style={{ color: secondaryInk, fontSize: 13.5, marginBottom: 0 }}>
              Read-only Paystack transaction monitoring, reconciliation exception tracking,
              and server-to-server pending payment verification.
            </Paragraph>
          </Card>
        </Col>
      </Row>

      {/* Editorial Module Readiness Ledger */}
      <Card
        variant="outlined"
        style={{
          borderRadius: 12,
          backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.DEEP_NAVY,
          borderColor: cardBorder,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 16,
          }}
        >
          <div>
            <span className="routic-eyebrow" style={{ color: secondaryInk }}>
              Engineering Integration Ledger
            </span>
            <Title level={4} style={{ margin: '4px 0 0 0', color: primaryInk }}>
              Portal Module Readiness by Backend Phase
            </Title>
          </div>
          <Text className="routic-serif-italic" style={{ color: secondaryInk, fontSize: 13 }}>
            “Endpoint integration unlocks strictly as each backend phase ships.”
          </Text>
        </div>

        <Divider style={{ margin: '12px 0 16px', borderColor: cardBorder }} />

        <Row gutter={[12, 12]}>
          {ROADMAP_MODULES.map((mod) => (
            <Col xs={12} sm={8} md={6} lg={4} key={mod.phase + mod.path}>
              <div
                onClick={() => navigate(mod.path)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') navigate(mod.path);
                }}
                style={{
                  padding: '10px 12px',
                  borderRadius: 8,
                  cursor: 'pointer',
                  backgroundColor: cardSurface,
                  border: `1px solid ${
                    mod.live ? ROUTIC_COLORS.BRIGHT_ORANGE : cardBorder
                  }`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  height: '100%',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Text
                    strong
                    style={{
                      fontSize: 11,
                      color: mod.live ? ROUTIC_COLORS.BRIGHT_ORANGE : secondaryInk,
                    }}
                  >
                    {mod.phase}
                  </Text>
                  {mod.live ? (
                    <CheckCircleOutlined style={{ fontSize: 12, color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
                  ) : (
                    <LockOutlined style={{ fontSize: 11, color: ROUTIC_COLORS.COOL_GRAY }} />
                  )}
                </div>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: 500,
                    color: mod.live ? primaryInk : secondaryInk,
                    lineHeight: 1.35,
                  }}
                >
                  {mod.title}
                </Text>
              </div>
            </Col>
          ))}
        </Row>
      </Card>
    </div>
  );
};
