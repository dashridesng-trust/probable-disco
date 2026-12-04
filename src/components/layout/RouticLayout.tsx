import React, { useState } from 'react';
import {
  Layout,
  Menu,
  Button,
  Space,
  Typography,
  Tag,
  Tooltip,
  Segmented,
  Drawer,
  Dropdown,
  Grid,
} from 'antd';
import {
  DashboardOutlined,
  SafetyCertificateOutlined,
  CarOutlined,
  CalendarOutlined,
  DollarOutlined,
  UserOutlined,
  AlertOutlined,
  MessageOutlined,
  FileTextOutlined,
  AuditOutlined,
  BulbOutlined,
  BulbFilled,
  MenuUnfoldOutlined,
  MenuFoldOutlined,
  ColumnHeightOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';
import { UserButton, useUser } from '@clerk/clerk-react';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme, type TableDensity } from '../../theme/ThemeContext';
import { ROUTIC_FONTS } from '../../theme/antdTheme';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;
const { useBreakpoint } = Grid;

const getPageHeading = (pathname: string): string => {
  if (pathname === '/') return 'Operations Overview';
  if (pathname.startsWith('/verifications/')) return 'Verification Dossier';
  if (pathname.startsWith('/verifications')) return 'Verification Queue';
  if (pathname.startsWith('/vehicles/')) return 'Vehicle Listing Dossier';
  if (pathname.startsWith('/vehicles')) return 'Vehicle Supply & Listings';
  if (pathname.startsWith('/bookings')) return 'Bookings Ledger';
  if (pathname.startsWith('/finance')) return 'Financial Operations';
  if (pathname.startsWith('/rentals')) return 'Active Rentals';
  if (pathname.startsWith('/inspections')) return 'Condition Inspections';
  if (pathname.startsWith('/payouts')) return 'Host Payouts';
  if (pathname.startsWith('/messages')) return 'Chat Moderation';
  if (pathname.startsWith('/cases')) return 'Incident Cases';
  if (pathname.startsWith('/disputes')) return 'Dispute Adjudication';
  if (pathname.startsWith('/reviews')) return 'Review Moderation';
  if (pathname.startsWith('/notifications')) return 'Broadcast Dispatch';
  if (pathname.startsWith('/users')) return 'User Directory';
  if (pathname.startsWith('/reports')) return 'Operational Reports';
  if (pathname.startsWith('/audit-logs')) return 'Compliance Audit Ledger';
  return 'Operations Management';
};

const getSelectedMenuKey = (pathname: string): string => {
  if (pathname === '/') return '/';
  const firstSegment = `/${pathname.split('/').filter(Boolean)[0] ?? ''}`;
  return firstSegment;
};

export const RouticLayout: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useUser();
  const { mode, toggleTheme, tableDensity, setTableDensity } = useRouticTheme();
  const screens = useBreakpoint();

  const isDesktop = screens.lg !== false;
  const isTabletOrAbove = screens.md !== false;
  const isLight = mode === 'light';
  const activeHeading = getPageHeading(location.pathname);

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: 'Operations Overview',
    },
    {
      type: 'divider' as const,
      style: {
        borderColor: isLight ? ROUTIC_COLORS.MIDNIGHT_BLUE : ROUTIC_COLORS.ROYAL_NAVY,
        margin: '10px 16px',
      },
    },
    {
      key: 'trust-safety-group',
      label: (
        <span
          style={{
            fontSize: 10,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: ROUTIC_COLORS.MUTED_LAVENDER,
            fontWeight: 600,
          }}
        >
          Active Desks — P2 &amp; P3
        </span>
      ),
      type: 'group' as const,
      children: [
        {
          key: '/verifications',
          icon: <SafetyCertificateOutlined />,
          label: (
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Verifications</span>
              <Tag
                style={{
                  fontSize: 10,
                  padding: '0 6px',
                  lineHeight: '16px',
                  backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                  color: ROUTIC_COLORS.GOLDEN_AMBER,
                  border: 'none',
                  marginInlineEnd: 0,
                  fontWeight: 600,
                }}
              >
                P2
              </Tag>
            </span>
          ),
        },
        {
          key: '/vehicles',
          icon: <CarOutlined />,
          label: (
            <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Vehicles &amp; Listings</span>
              <Tag
                style={{
                  fontSize: 10,
                  padding: '0 6px',
                  lineHeight: '16px',
                  backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                  color: ROUTIC_COLORS.GOLDEN_AMBER,
                  border: 'none',
                  marginInlineEnd: 0,
                  fontWeight: 600,
                }}
              >
                P3
              </Tag>
            </span>
          ),
        },
      ],
    },
    {
      type: 'divider' as const,
      style: {
        borderColor: isLight ? ROUTIC_COLORS.MIDNIGHT_BLUE : ROUTIC_COLORS.ROYAL_NAVY,
        margin: '10px 16px',
      },
    },
    {
      key: 'gated-group',
      label: (
        <span
          style={{
            fontSize: 10,
            textTransform: 'uppercase',
            letterSpacing: '0.1em',
            color: ROUTIC_COLORS.MUTED_BLUE_GRAY,
            fontWeight: 600,
          }}
        >
          Gated Roadmap — P4–P14
        </span>
      ),
      type: 'group' as const,
      children: [
        { key: '/bookings', icon: <CalendarOutlined />, label: <span>Bookings (P4)</span> },
        { key: '/finance', icon: <DollarOutlined />, label: <span>Finance &amp; Ledger (P5)</span> },
        { key: '/rentals', icon: <CalendarOutlined />, label: <span>Rentals (P6)</span> },
        { key: '/inspections', icon: <SafetyCertificateOutlined />, label: <span>Inspections (P7)</span> },
        { key: '/payouts', icon: <DollarOutlined />, label: <span>Payouts (P8)</span> },
        { key: '/messages', icon: <MessageOutlined />, label: <span>Messages (P9)</span> },
        { key: '/cases', icon: <AlertOutlined />, label: <span>Incidents &amp; Cases (P10)</span> },
        { key: '/disputes', icon: <AlertOutlined />, label: <span>Disputes (P10)</span> },
        { key: '/reviews', icon: <FileTextOutlined />, label: <span>Reviews (P11)</span> },
        { key: '/notifications', icon: <MessageOutlined />, label: <span>Notifications (P12)</span> },
        { key: '/users', icon: <UserOutlined />, label: <span>Users (P13)</span> },
        { key: '/reports', icon: <FileTextOutlined />, label: <span>Reports</span> },
        { key: '/audit-logs', icon: <AuditOutlined />, label: <span>Audit Logs (P14)</span> },
      ],
    },
  ];

  const renderBrandMasthead = (isCollapsed: boolean) => (
    <div
      onClick={() => {
        navigate('/');
        setMobileDrawerOpen(false);
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          navigate('/');
          setMobileDrawerOpen(false);
        }
      }}
      style={{
        height: 72,
        display: 'flex',
        alignItems: 'center',
        padding: '0 22px',
        gap: 12,
        cursor: 'pointer',
        borderBottom: `1px solid ${
          isLight ? ROUTIC_COLORS.MIDNIGHT_BLUE : ROUTIC_COLORS.ROYAL_NAVY
        }`,
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          minWidth: 36,
          borderRadius: 10,
          backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: ROUTIC_FONTS.DISPLAY,
          fontWeight: 600,
          fontSize: 20,
          color: ROUTIC_COLORS.WARM_PARCHMENT,
          boxShadow: '0 3px 10px rgba(255, 91, 26, 0.35)',
        }}
      >
        R
      </div>
      {!isCollapsed && (
        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.15 }}>
          <span
            style={{
              fontFamily: ROUTIC_FONTS.DISPLAY,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              fontWeight: 600,
              fontSize: 20,
              letterSpacing: '-0.02em',
            }}
          >
            Routic
          </span>
          <span
            style={{
              fontFamily: ROUTIC_FONTS.DISPLAY,
              fontStyle: 'italic',
              color: ROUTIC_COLORS.MUTED_LAVENDER,
              fontSize: 11,
              marginTop: 2,
            }}
          >
            Operations Ledger
          </span>
        </div>
      )}
    </div>
  );

  const renderNavigationMenu = () => (
    <Menu
      theme="dark"
      mode="inline"
      selectedKeys={[getSelectedMenuKey(location.pathname)]}
      items={menuItems}
      onClick={({ key }) => {
        if (!key.startsWith('divider') && !key.endsWith('-group')) {
          navigate(key);
          setMobileDrawerOpen(false);
        }
      }}
      style={{
        background: 'transparent',
        marginTop: 12,
        paddingBottom: 24,
        borderRight: 'none',
      }}
    />
  );

  const densityMenuItems = [
    { key: 'small', label: 'Compact Rows' },
    { key: 'middle', label: 'Default Rows' },
    { key: 'large', label: 'Relaxed Rows' },
  ];

  return (
    <Layout style={{ minHeight: '100vh' }}>
      {/* Desktop Persistent Sidebar */}
      {isDesktop && (
        <Sider
          collapsible
          collapsed={collapsed}
          onCollapse={(val) => setCollapsed(val)}
          trigger={null}
          width={260}
          style={{
            background: isLight ? ROUTIC_COLORS.DEEP_NAVY : ROUTIC_COLORS.DARK_NAVY,
            borderRight: `1px solid ${
              isLight ? ROUTIC_COLORS.MIDNIGHT_BLUE : ROUTIC_COLORS.ROYAL_NAVY
            }`,
          }}
        >
          {renderBrandMasthead(collapsed)}
          {renderNavigationMenu()}
        </Sider>
      )}

      {/* Mobile / Tablet Slide-out Navigation Drawer */}
      {!isDesktop && (
        <Drawer
          placement="left"
          open={mobileDrawerOpen}
          onClose={() => setMobileDrawerOpen(false)}
          width={268}
          closable={false}
          styles={{
            body: {
              padding: 0,
              background: isLight ? ROUTIC_COLORS.DEEP_NAVY : ROUTIC_COLORS.DARK_NAVY,
            },
          }}
        >
          {renderBrandMasthead(false)}
          {renderNavigationMenu()}
        </Drawer>
      )}

      <Layout
        style={{
          background: isLight ? ROUTIC_COLORS.WARM_PARCHMENT : ROUTIC_COLORS.DARK_NAVY,
          minWidth: 0,
        }}
      >
        {/* Top Editorial Header */}
        <Header
          style={{
            padding: isDesktop ? '0 28px' : '0 16px',
            background: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.DEEP_NAVY,
            borderBottom: `1px solid ${
              isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY
            }`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            height: isDesktop ? 72 : 64,
            lineHeight: 'normal',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: isDesktop ? 16 : 10,
              minWidth: 0,
              flex: 1,
            }}
          >
            <Button
              type="text"
              aria-label={
                isDesktop
                  ? collapsed
                    ? 'Expand sidebar'
                    : 'Collapse sidebar'
                  : 'Open navigation menu'
              }
              icon={
                isDesktop ? (
                  collapsed ? (
                    <MenuUnfoldOutlined />
                  ) : (
                    <MenuFoldOutlined />
                  )
                ) : (
                  <MenuUnfoldOutlined />
                )
              }
              onClick={() =>
                isDesktop ? setCollapsed(!collapsed) : setMobileDrawerOpen(true)
              }
              style={{
                fontSize: 16,
                flexShrink: 0,
                color: isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT,
              }}
            />
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                lineHeight: 1.2,
                minWidth: 0,
              }}
            >
              <span
                className="routic-eyebrow"
                style={{
                  color: isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER,
                  fontSize: 10,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                Marketplace Governance
              </span>
              <span
                style={{
                  fontFamily: ROUTIC_FONTS.DISPLAY,
                  fontWeight: 600,
                  fontSize: isDesktop ? 18 : 16,
                  letterSpacing: '-0.02em',
                  color: isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT,
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {activeHeading}
              </span>
            </div>
          </div>

          <Space
            direction="horizontal"
            size={isDesktop ? 14 : 8}
            align="center"
            style={{ flexShrink: 0 }}
          >
            {/* Table Density Control: Full Segmented on Desktop, Compact Dropdown on smaller viewports */}
            {isDesktop ? (
              <Tooltip title="Adjust table row density across queues">
                <Space size={6} align="center">
                  <ColumnHeightOutlined
                    style={{
                      color: isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER,
                      fontSize: 13,
                    }}
                  />
                  <Segmented<TableDensity>
                    size="small"
                    value={tableDensity}
                    onChange={(val) => setTableDensity(val)}
                    options={[
                      { label: 'Compact', value: 'small' },
                      { label: 'Default', value: 'middle' },
                      { label: 'Relaxed', value: 'large' },
                    ]}
                    style={{
                      backgroundColor: isLight
                        ? ROUTIC_COLORS.WARM_PARCHMENT
                        : ROUTIC_COLORS.MIDNIGHT_BLUE,
                    }}
                  />
                </Space>
              </Tooltip>
            ) : (
              <Dropdown
                menu={{
                  items: densityMenuItems,
                  selectedKeys: [tableDensity],
                  onClick: ({ key }) => setTableDensity(key as TableDensity),
                }}
                trigger={['click']}
              >
                <Button
                  size="small"
                  icon={<ColumnHeightOutlined />}
                  aria-label="Table density"
                  style={{
                    backgroundColor: isLight
                      ? ROUTIC_COLORS.WARM_IVORY
                      : ROUTIC_COLORS.MIDNIGHT_BLUE,
                    borderColor: isLight
                      ? ROUTIC_COLORS.SAND_RULE
                      : ROUTIC_COLORS.ROYAL_NAVY,
                    color: isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT,
                  }}
                />
              </Dropdown>
            )}

            {/* Theme Toggle Button */}
            <Tooltip
              title={
                isLight ? 'Switch to Dark Navy theme' : 'Switch to Warm Parchment theme (Default)'
              }
            >
              <Button
                type="default"
                shape={isTabletOrAbove ? 'round' : 'circle'}
                size="small"
                icon={
                  isLight ? (
                    <BulbOutlined style={{ color: ROUTIC_COLORS.CHARCOAL_INK }} />
                  ) : (
                    <BulbFilled style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }} />
                  )
                }
                onClick={toggleTheme}
                style={{
                  backgroundColor: isLight
                    ? ROUTIC_COLORS.WARM_IVORY
                    : ROUTIC_COLORS.MIDNIGHT_BLUE,
                  borderColor: isLight
                    ? ROUTIC_COLORS.SAND_RULE
                    : ROUTIC_COLORS.ROYAL_NAVY,
                  color: isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT,
                  fontSize: 12,
                  fontWeight: 500,
                }}
              >
                {isTabletOrAbove ? (isLight ? 'Parchment' : 'Navy') : null}
              </Button>
            </Tooltip>

            {/* Admin Role Pill */}
            {isTabletOrAbove && (
              <Tag
                style={{
                  backgroundColor: ROUTIC_COLORS.DEEP_NAVY,
                  color: ROUTIC_COLORS.WARM_PARCHMENT,
                  border: `1px solid ${ROUTIC_COLORS.ROYAL_NAVY}`,
                  fontWeight: 600,
                  fontSize: 11,
                  letterSpacing: '0.06em',
                  padding: '2px 10px',
                  borderRadius: 999,
                  marginInlineEnd: 0,
                  whiteSpace: 'nowrap',
                }}
              >
                ADMIN
              </Tag>
            )}

            {/* Clerk User Button */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              {isTabletOrAbove && (
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: 500,
                    whiteSpace: 'nowrap',
                    color: isLight
                      ? ROUTIC_COLORS.CHARCOAL_INK
                      : ROUTIC_COLORS.WARM_PARCHMENT,
                  }}
                >
                  {user?.fullName || user?.firstName || 'Administrator'}
                </Text>
              )}
              <UserButton afterSignOutUrl="/login" />
            </div>
          </Space>
        </Header>

        {/* Content Area */}
        <Content
          style={{
            margin: isDesktop ? '28px 28px 0' : '16px 16px 0',
            overflow: 'initial',
            minHeight: 'calc(100vh - 140px)',
          }}
        >
          {children}
        </Content>

        {/* Editorial Footer */}
        <footer
          style={{
            textAlign: 'center',
            padding: isDesktop ? '20px 28px 24px' : '16px 16px 20px',
            color: isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER,
            fontSize: 12,
            borderTop: `1px solid ${
              isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.MIDNIGHT_BLUE
            }`,
            marginTop: 32,
          }}
        >
          Routic Operations Portal — Authorized Personnel Only — Immutable Audit Trail Active
        </footer>
      </Layout>
    </Layout>
  );
};
