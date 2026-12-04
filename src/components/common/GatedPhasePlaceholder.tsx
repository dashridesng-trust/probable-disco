import React from 'react';
import { Card, Result, Tag, Typography, Space, Divider, Row, Col } from 'antd';
import { LockOutlined, ApiOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';
import { ROUTIC_FONTS } from '../../theme/antdTheme';

const { Title, Text, Paragraph } = Typography;

export interface GatedPhasePlaceholderProps {
  phaseNumber: number;
  phaseName: string;
  description: string;
  backendModule: string;
  backendPath: string;
  requiredEndpoints: string[];
  expectedFeatures: string[];
}

export const GatedPhasePlaceholder: React.FC<GatedPhasePlaceholderProps> = ({
  phaseNumber,
  phaseName,
  description,
  backendModule,
  backendPath,
  requiredEndpoints,
  expectedFeatures,
}) => {
  const { mode } = useRouticTheme();
  const isLight = mode === 'light';

  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const subCardSurface = isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.MIDNIGHT_BLUE;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  return (
    <div style={{ maxWidth: 1040, margin: '0 auto', padding: '12px 0' }}>
      <Card
        variant="outlined"
        style={{
          borderRadius: 14,
          backgroundColor: cardSurface,
          borderColor: cardBorder,
          boxShadow: isLight
            ? '0 6px 20px rgba(20, 20, 19, 0.05)'
            : '0 6px 20px rgba(0, 0, 0, 0.35)',
        }}
      >
        <Result
          icon={
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 72,
                height: 72,
                borderRadius: 18,
                backgroundColor: isLight ? ROUTIC_COLORS.CREAM_SURFACE : ROUTIC_COLORS.ROYAL_NAVY,
                border: `1px solid ${cardBorder}`,
                color: ROUTIC_COLORS.BRIGHT_ORANGE,
                fontSize: 30,
              }}
            >
              <LockOutlined />
            </div>
          }
          title={
            <Space direction="vertical" size={8} style={{ width: '100%' }}>
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
                <Tag
                  style={{
                    backgroundColor: ROUTIC_COLORS.DEEP_NAVY,
                    color: ROUTIC_COLORS.GOLDEN_AMBER,
                    border: 'none',
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                  }}
                >
                  PHASE {phaseNumber} — GATED
                </Tag>
                <Tag
                  style={{
                    backgroundColor: subCardSurface,
                    color: secondaryInk,
                    borderColor: cardBorder,
                  }}
                >
                  <ClockCircleOutlined style={{ marginRight: 4 }} /> Awaiting Backend Service
                </Tag>
              </div>
              <Title
                level={2}
                style={{
                  margin: 0,
                  color: primaryInk,
                }}
              >
                {phaseName}
              </Title>
            </Space>
          }
          subTitle={
            <Paragraph
              className="routic-prose"
              style={{
                color: secondaryInk,
                fontSize: 15,
                margin: '8px auto 0',
              }}
            >
              {description}
            </Paragraph>
          }
        />

        <Divider style={{ borderColor: cardBorder }} />

        <Row gutter={[20, 20]}>
          <Col xs={24} md={12}>
            <Card
              size="small"
              variant="outlined"
              title={
                <Space>
                  <ApiOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
                  <span style={{ fontFamily: ROUTIC_FONTS.DISPLAY, color: primaryInk }}>
                    Backend Integration Contract
                  </span>
                </Space>
              }
              style={{
                backgroundColor: subCardSurface,
                borderColor: cardBorder,
                borderRadius: 10,
                height: '100%',
              }}
            >
              <Paragraph style={{ margin: 0, fontSize: 13.5, color: primaryInk }}>
                <strong>Module:</strong> <Text code>{backendModule}</Text>
                <br />
                <strong>Source Path:</strong> <Text code>{backendPath}</Text>
              </Paragraph>
              <div style={{ marginTop: 14 }}>
                <Text className="routic-eyebrow" style={{ color: secondaryInk }}>
                  Required Admin Endpoints
                </Text>
                <ul
                  style={{
                    margin: '8px 0 0 0',
                    paddingLeft: 18,
                    fontSize: 12.5,
                    lineHeight: 1.6,
                    color: secondaryInk,
                  }}
                >
                  {requiredEndpoints.map((ep, idx) => (
                    <li key={idx} style={{ marginBottom: 6 }}>
                      <Text code>{ep}</Text>
                    </li>
                  ))}
                </ul>
              </div>
            </Card>
          </Col>

          <Col xs={24} md={12}>
            <Card
              size="small"
              variant="outlined"
              title={
                <Space>
                  <CheckCircleOutlined style={{ color: ROUTIC_COLORS.GOLDEN_AMBER }} />
                  <span style={{ fontFamily: ROUTIC_FONTS.DISPLAY, color: primaryInk }}>
                    Planned Frontend Capabilities
                  </span>
                </Space>
              }
              style={{
                backgroundColor: subCardSurface,
                borderColor: cardBorder,
                borderRadius: 10,
                height: '100%',
              }}
            >
              <ul
                style={{
                  margin: 0,
                  paddingLeft: 18,
                  fontSize: 13.5,
                  lineHeight: 1.6,
                  color: secondaryInk,
                }}
              >
                {expectedFeatures.map((feat, idx) => (
                  <li key={idx} style={{ marginBottom: 8 }}>
                    {feat}
                  </li>
                ))}
              </ul>
            </Card>
          </Col>
        </Row>
      </Card>
    </div>
  );
};
