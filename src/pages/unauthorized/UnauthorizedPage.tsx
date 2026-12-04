import React from 'react';
import { Result, Button, Card, Typography } from 'antd';
import { LockOutlined, LogoutOutlined } from '@ant-design/icons';
import { useClerk, useUser } from '@clerk/clerk-react';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';
import { ROUTIC_FONTS } from '../../theme/antdTheme';

const { Paragraph, Text } = Typography;

export const UnauthorizedPage: React.FC = () => {
  const { signOut } = useClerk();
  const { user } = useUser();
  const { mode } = useRouticTheme();

  const isLight = mode === 'light';
  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: isLight
          ? ROUTIC_COLORS.WARM_PARCHMENT
          : ROUTIC_COLORS.DARK_NAVY,
        padding: 24,
      }}
    >
      <Card
        variant="outlined"
        style={{
          maxWidth: 560,
          width: '100%',
          borderRadius: 14,
          backgroundColor: cardSurface,
          borderColor: cardBorder,
          boxShadow: isLight
            ? '0 8px 24px rgba(20, 20, 19, 0.06)'
            : '0 8px 24px rgba(0, 0, 0, 0.45)',
        }}
      >
        <Result
          icon={
            <LockOutlined
              style={{
                color: ROUTIC_COLORS.BRIGHT_ORANGE,
                fontSize: 56,
              }}
            />
          }
          title={
            <span
              style={{
                fontFamily: ROUTIC_FONTS.DISPLAY,
                color: primaryInk,
                fontWeight: 600,
                letterSpacing: '-0.02em',
              }}
            >
              Administrator Access Required
            </span>
          }
          subTitle={
            <span style={{ color: secondaryInk, lineHeight: 1.6 }}>
              Your account ({user?.primaryEmailAddress?.emailAddress || 'current session'}) is
              authenticated, but has not been assigned administrative privileges.
            </span>
          }
          extra={[
            <div
              key="details"
              style={{
                marginBottom: 24,
                textAlign: 'left',
                padding: '16px 18px',
                borderRadius: 10,
                backgroundColor: isLight
                  ? ROUTIC_COLORS.CREAM_SURFACE
                  : ROUTIC_COLORS.MIDNIGHT_BLUE,
                border: `1px solid ${cardBorder}`,
              }}
            >
              <Paragraph
                className="routic-prose"
                style={{
                  color: secondaryInk,
                  fontSize: 13.5,
                  margin: 0,
                }}
              >
                In accordance with Routic Security and RBAC policies:
                <br />
                • Admin accounts require manual authorization via the Clerk Dashboard.
                <br />
                • The claim <Text code>publicMetadata.role = “ADMIN”</Text> must be
                provisioned by an authorized security administrator.
                <br />
                • Self-service promotion or admin invitation within this portal is
                strictly prohibited.
              </Paragraph>
            </div>,
            <Button
              key="signout"
              type="primary"
              size="large"
              icon={<LogoutOutlined />}
              onClick={() => signOut({ redirectUrl: '/login' })}
              style={{
                backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                color: ROUTIC_COLORS.WARM_PARCHMENT,
                fontWeight: 600,
                padding: '0 24px',
              }}
            >
              Sign Out &amp; Switch Account
            </Button>,
          ]}
        />
      </Card>
    </div>
  );
};
