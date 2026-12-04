import React, { useEffect } from 'react';
import { SignIn, useUser } from '@clerk/clerk-react';
import { Card, Alert, Typography, Spin } from 'antd';
import { useNavigate } from 'react-router-dom';
import { SafetyCertificateOutlined } from '@ant-design/icons';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';
import { ROUTIC_FONTS } from '../../theme/antdTheme';

const { Text, Paragraph } = Typography;

export const LoginPage: React.FC = () => {
  const { mode } = useRouticTheme();
  const { isLoaded, isSignedIn, user } = useUser();
  const navigate = useNavigate();
  const isLight = mode === 'light';

  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  useEffect(() => {
    if (isLoaded && isSignedIn && user) {
      const role = user.publicMetadata?.['role'] as string | undefined;
      const isAdmin = role === 'ADMIN' || role === 'admin';

      if (isAdmin) {
        navigate('/', { replace: true });
      } else {
        navigate('/unauthorized', { replace: true });
      }
    }
  }, [isLoaded, isSignedIn, user, navigate]);

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: isLight
          ? ROUTIC_COLORS.WARM_PARCHMENT
          : ROUTIC_COLORS.DARK_NAVY,
        padding: 24,
      }}
    >
      <div style={{ marginBottom: 24, textAlign: 'center', maxWidth: 480 }}>
        <div
          style={{
            display: 'inline-flex',
            width: 52,
            height: 52,
            borderRadius: 12,
            backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: ROUTIC_FONTS.DISPLAY,
            fontWeight: 600,
            fontSize: 26,
            color: ROUTIC_COLORS.WARM_PARCHMENT,
            marginBottom: 14,
            boxShadow: '0 4px 14px rgba(255, 91, 26, 0.35)',
          }}
        >
          R
        </div>
        <div>
          <span
            className="routic-eyebrow"
            style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, marginBottom: 6 }}
          >
            Platform Governance
          </span>
        </div>
        <h1
          style={{
            fontFamily: ROUTIC_FONTS.DISPLAY,
            fontSize: 'clamp(1.75rem, 1.4rem + 1vw, 2.2rem)',
            fontWeight: 600,
            lineHeight: 1.15,
            letterSpacing: '-0.02em',
            color: primaryInk,
            margin: '0 0 8px 0',
          }}
        >
          Routic Admin Portal
        </h1>
        <Paragraph
          className="routic-serif-italic"
          style={{
            fontSize: 15,
            color: secondaryInk,
            margin: 0,
            lineHeight: 1.5,
          }}
        >
          Authorized Administrative Operations &amp; Compliance Ledger
        </Paragraph>
      </div>

      <div style={{ maxWidth: 480, width: '100%', marginBottom: 16 }}>
        <Alert
          showIcon
          icon={<SafetyCertificateOutlined style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }} />}
          message={
            <span
              style={{
                fontFamily: ROUTIC_FONTS.DISPLAY,
                fontWeight: 600,
                color: primaryInk,
              }}
            >
              Restricted Access Notice
            </span>
          }
          description={
            <Text
              style={{
                fontSize: 12.5,
                color: secondaryInk,
                lineHeight: 1.6,
              }}
            >
              Sign-in is permitted exclusively for operators carrying the{' '}
              <Text code>ADMIN</Text> role in Clerk public metadata. Non-admin
              sessions are automatically rejected and redirected.
            </Text>
          }
          style={{
            backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE,
            borderColor: cardBorder,
            borderLeft: `4px solid ${ROUTIC_COLORS.GOLDEN_AMBER}`,
            borderRadius: 10,
          }}
        />
      </div>

      <Card
        variant="outlined"
        style={{
          borderRadius: 14,
          backgroundColor: cardSurface,
          borderColor: cardBorder,
          boxShadow: isLight
            ? '0 8px 24px rgba(20, 20, 19, 0.06)'
            : '0 8px 24px rgba(0, 0, 0, 0.45)',
          width: '100%',
          maxWidth: 480,
          textAlign: 'center',
        }}
        styles={{ body: { padding: 24 } }}
      >
        {!isLoaded ? (
          <div style={{ padding: 48 }}>
            <Spin size="large" />
          </div>
        ) : (
          <SignIn
            routing="path"
            path="/login"
            fallbackRedirectUrl="/"
            forceRedirectUrl="/"
            appearance={{
              variables: {
                fontFamily: ROUTIC_FONTS.BODY,
                fontFamilyButtons: ROUTIC_FONTS.BODY,
                colorPrimary: ROUTIC_COLORS.BRIGHT_ORANGE,
                colorBackground: cardSurface,
                colorText: primaryInk,
                colorTextSecondary: secondaryInk,
              },
              elements: {
                headerTitle: {
                  fontFamily: ROUTIC_FONTS.DISPLAY,
                  letterSpacing: '-0.02em',
                },
                formButtonPrimary: {
                  backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                  color: ROUTIC_COLORS.WARM_PARCHMENT,
                  '&:hover': {
                    backgroundColor: ROUTIC_COLORS.GOLDEN_AMBER,
                  },
                },
                card: {
                  boxShadow: 'none',
                  background: 'transparent',
                },
                footerAction: {
                  display: 'none',
                },
              },
            }}
          />
        )}
      </Card>
    </div>
  );
};
