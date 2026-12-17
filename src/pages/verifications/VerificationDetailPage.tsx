import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Tag,
  Button,
  Space,
  Typography,
  Descriptions,
  Modal,
  Form,
  Input,
  Select,
  DatePicker,
  Image,
  Segmented,
  Alert,
  Divider,
  App,
} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  EnvironmentOutlined,
  ClockCircleOutlined,
  CalendarOutlined,
  LockOutlined,
} from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { apiClient } from '../../api/client';
import { ROUTIC_COLORS } from '../../theme/colors';
import { useRouticTheme } from '../../theme/ThemeContext';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

type DocReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

interface DocReviewState {
  status: DocReviewStatus;
  reason: string;
}

export const VerificationDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { mode } = useRouticTheme();
  const { message } = App.useApp();
  const isLight = mode === 'light';

  const primaryInk = isLight ? ROUTIC_COLORS.CHARCOAL_INK : ROUTIC_COLORS.WARM_PARCHMENT;
  const secondaryInk = isLight ? ROUTIC_COLORS.SLATE_GRAY : ROUTIC_COLORS.MUTED_LAVENDER;
  const cardSurface = isLight ? ROUTIC_COLORS.WARM_IVORY : ROUTIC_COLORS.DEEP_NAVY;
  const cardBorder = isLight ? ROUTIC_COLORS.WARM_STONE : ROUTIC_COLORS.ROYAL_NAVY;

  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [docReviews, setDocReviews] = useState<Record<string, DocReviewState>>({});
  const [isReviewModalVisible, setIsReviewModalVisible] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);
  const [form] = Form.useForm();

  const syncDocReviewsFromData = useCallback((caseData: any) => {
    const initial: Record<string, DocReviewState> = {};
    if (Array.isArray(caseData?.documents)) {
      for (const doc of caseData.documents) {
        initial[doc.type] = {
          status: (doc.status as DocReviewStatus) || 'PENDING',
          reason: doc.rejectionReason || '',
        };
      }
    }
    setDocReviews(initial);
  }, []);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      const res = await apiClient.get(`/verifications/${id}`);
      if (res.data?.success) {
        setData(res.data.data);
        syncDocReviewsFromData(res.data.data);
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to load case details';
      message.error(errorMsg);
    } finally {
      setLoading(false);
    }
  }, [id, message, syncDocReviewsFromData]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  const docSummary = useMemo(() => {
    const docs: any[] = data?.documents || [];
    let approved = 0;
    let rejected = 0;
    let pending = 0;

    for (const doc of docs) {
      const st = docReviews[doc.type]?.status || doc.status || 'PENDING';
      if (st === 'APPROVED') approved += 1;
      else if (st === 'REJECTED') rejected += 1;
      else pending += 1;
    }

    const canFullyApprove = docs.length > 0 && rejected === 0 && pending === 0;
    return { total: docs.length, approved, rejected, pending, canFullyApprove };
  }, [data, docReviews]);

  const updateDocReview = (docType: string, patch: Partial<DocReviewState>) => {
    setDocReviews((prev) => ({
      ...prev,
      [docType]: {
        status: prev[docType]?.status || 'PENDING',
        reason: prev[docType]?.reason || '',
        ...patch,
      },
    }));
  };

  const openAdjudicationModal = () => {
    const missingReasonDoc = (data?.documents || []).find((doc: any) => {
      const review = docReviews[doc.type];
      return review?.status === 'REJECTED' && !review.reason?.trim();
    });

    if (missingReasonDoc) {
      message.warning(
        `Please enter a specific error reason for flagged document: ${missingReasonDoc.type}`,
      );
      return;
    }

    const defaultOutcome = docSummary.canFullyApprove
      ? 'APPROVED'
      : docSummary.rejected > 0
        ? 'RETRY_REQUIRED'
        : 'PENDING';

    const flaggedReasons = (data?.documents || [])
      .filter((doc: any) => docReviews[doc.type]?.status === 'REJECTED')
      .map((doc: any) => `${doc.type}: ${docReviews[doc.type]?.reason?.trim()}`)
      .join('; ');

    form.setFieldsValue({
      status: defaultOutcome,
      decisionReason:
        flaggedReasons ||
        (docSummary.canFullyApprove
          ? 'All submitted documents verified and compliant.'
          : ''),
      vehicleLicenseExpiryDate: data?.expiryDates?.vehicleLicenseExpiryDate
        ? dayjs(data.expiryDates.vehicleLicenseExpiryDate)
        : undefined,
      roadWorthinessExpiryDate: data?.expiryDates?.roadWorthinessExpiryDate
        ? dayjs(data.expiryDates.roadWorthinessExpiryDate)
        : undefined,
      insuranceExpiryDate: data?.expiryDates?.insuranceExpiryDate
        ? dayjs(data.expiryDates.insuranceExpiryDate)
        : undefined,
      hackneyPermitExpiryDate: data?.expiryDates?.hackneyPermitExpiryDate
        ? dayjs(data.expiryDates.hackneyPermitExpiryDate)
        : undefined,
    });
    setIsReviewModalVisible(true);
  };

  const handleReviewSubmit = async (values: any) => {
    if (!id) return;

    if (values.status === 'APPROVED' && !docSummary.canFullyApprove) {
      message.error(
        'Cannot approve case while documents are flagged with errors or still pending review.',
      );
      return;
    }

    setSubmittingReview(true);
    try {
      const documentReviewsPayload = Object.entries(docReviews)
        .filter(([, state]) => state.status === 'APPROVED' || state.status === 'REJECTED')
        .map(([type, state]) => ({
          type,
          status: state.status as 'APPROVED' | 'REJECTED',
          ...(state.status === 'REJECTED' && state.reason?.trim()
            ? { reason: state.reason.trim() }
            : {}),
        }));

      const payload: Record<string, unknown> = {
        status: values.status,
        decisionReason: values.decisionReason?.trim(),
      };

      if (values.reviewNotes?.trim()) {
        payload.reviewNotes = values.reviewNotes.trim();
      }
      if (documentReviewsPayload.length > 0) {
        payload.documentReviews = documentReviewsPayload;
      }

      if (data?.targetType === 'VEHICLE') {
        const expiryDates: Record<string, string> = {};
        if (values.vehicleLicenseExpiryDate) {
          expiryDates.vehicleLicenseExpiryDate = values.vehicleLicenseExpiryDate.toISOString();
        }
        if (values.roadWorthinessExpiryDate) {
          expiryDates.roadWorthinessExpiryDate = values.roadWorthinessExpiryDate.toISOString();
        }
        if (values.insuranceExpiryDate) {
          expiryDates.insuranceExpiryDate = values.insuranceExpiryDate.toISOString();
        }
        if (values.hackneyPermitExpiryDate) {
          expiryDates.hackneyPermitExpiryDate = values.hackneyPermitExpiryDate.toISOString();
        }
        if (Object.keys(expiryDates).length > 0) {
          payload.expiryDates = expiryDates;
        }
      }

      const res = await apiClient.patch(`/verifications/${id}/review`, payload);
      if (res.data?.success) {
        message.success('Verification case adjudicated successfully.');
        setIsReviewModalVisible(false);
        form.resetFields();
        fetchDetail();
      }
    } catch (err: unknown) {
      const errorMsg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Failed to adjudicate verification';
      message.error(errorMsg);
    } finally {
      setSubmittingReview(false);
    }
  };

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

  if (!data) {
    return (
      <Card
        variant="outlined"
        style={{
          borderRadius: 12,
          textAlign: 'center',
          padding: 48,
          backgroundColor: cardSurface,
          borderColor: cardBorder,
        }}
      >
        <Text className="routic-serif-italic" style={{ color: secondaryInk, fontSize: 16 }}>
          Verification record not found.
        </Text>
        <div style={{ marginTop: 16 }}>
          <Button onClick={() => navigate('/verifications')}>Return to Queue</Button>
        </div>
      </Card>
    );
  }

  const applicant =
    data.userId && typeof data.userId === 'object' ? data.userId : null;

  return (
    <div style={{ maxWidth: 1360, margin: '0 auto' }}>
      {/* Top Bar */}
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
            onClick={() => navigate('/verifications')}
            size="small"
            style={{
              marginBottom: 10,
              borderColor: isLight ? ROUTIC_COLORS.SAND_RULE : ROUTIC_COLORS.ROYAL_NAVY,
              color: primaryInk,
            }}
          >
            Back to Verification Queue
          </Button>
          <div>
            <span className="routic-eyebrow" style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }}>
              Case Dossier — {data.targetType}
            </span>
            <Title
              level={2}
              style={{
                margin: '4px 0 0 0',
                color: primaryInk,
              }}
            >
              {data.targetType} Verification ({data.applicantType})
            </Title>
          </div>
        </div>

        <Space direction="horizontal" size={12}>
          <Button
            type="primary"
            size="large"
            onClick={openAdjudicationModal}
            style={{
              backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              color: ROUTIC_COLORS.WARM_PARCHMENT,
              fontWeight: 600,
              padding: '0 22px',
            }}
          >
            {docSummary.canFullyApprove ? 'Adjudicate & Approve' : 'Save Review Decision'}
          </Button>
        </Space>
      </div>

      {/* Case Overview & Document Evidence */}
      <Row gutter={[20, 20]}>
        <Col xs={24} lg={8}>
          <Card
            title={<span style={{ color: primaryInk }}>Case Metadata</span>}
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
              marginBottom: 20,
            }}
          >
            <Descriptions column={1} size="small">
              <Descriptions.Item label="Case ID">
                <Text code>{data._id}</Text>
              </Descriptions.Item>
              {applicant && (
                <Descriptions.Item label="Applicant">
                  <Text strong style={{ color: primaryInk }}>
                    {`${applicant.firstName || ''} ${applicant.lastName || ''}`.trim() ||
                      applicant.email}
                  </Text>
                </Descriptions.Item>
              )}
              {applicant?.email && (
                <Descriptions.Item label="Email">{applicant.email}</Descriptions.Item>
              )}
              <Descriptions.Item label="Target Type">
                <Tag
                  style={{
                    backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                    color: ROUTIC_COLORS.WARM_PARCHMENT,
                    border: 'none',
                    fontWeight: 600,
                  }}
                >
                  {data.targetType}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Applicant Type">
                <Text strong style={{ color: primaryInk }}>{data.applicantType}</Text>
              </Descriptions.Item>
              <Descriptions.Item label="Current Status">
                <Tag
                  style={{
                    backgroundColor:
                      data.status === 'APPROVED'
                        ? ROUTIC_COLORS.ROYAL_NAVY
                        : data.status === 'PENDING'
                          ? ROUTIC_COLORS.GOLDEN_AMBER
                          : ROUTIC_COLORS.BRIGHT_ORANGE,
                    color:
                      data.status === 'PENDING'
                        ? ROUTIC_COLORS.CHARCOAL_INK
                        : ROUTIC_COLORS.WARM_PARCHMENT,
                    border: 'none',
                    fontWeight: 600,
                  }}
                >
                  {data.status}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Submitted">
                <span className="routic-numeral">
                  {dayjs(data.createdAt).format('YYYY-MM-DD HH:mm:ss')}
                </span>
              </Descriptions.Item>
              {data.reviewedAt && (
                <Descriptions.Item label="Reviewed At">
                  <span className="routic-numeral">
                    {dayjs(data.reviewedAt).format('YYYY-MM-DD HH:mm:ss')}
                  </span>
                </Descriptions.Item>
              )}
              {data.decisionReason && (
                <Descriptions.Item label="Decision Reason">
                  <Text style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, fontWeight: 500 }}>
                    {data.decisionReason}
                  </Text>
                </Descriptions.Item>
              )}
              {data.reviewNotes && (
                <Descriptions.Item label="Internal Notes">
                  <Text>{data.reviewNotes}</Text>
                </Descriptions.Item>
              )}
            </Descriptions>
          </Card>

          {/* GPS Pin Drop Comparison Card */}
          {data.locationPin && (
            <Card
              title={
                <Space>
                  <EnvironmentOutlined style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE }} />
                  <span style={{ color: primaryInk }}>Applicant GPS Pin Drop</span>
                </Space>
              }
              variant="outlined"
              style={{
                borderRadius: 12,
                backgroundColor: cardSurface,
                borderColor: cardBorder,
              }}
            >
              <Paragraph className="routic-prose" style={{ fontSize: 13, color: secondaryInk }}>
                Captured via device GPS during proof-of-address submission:
              </Paragraph>
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Latitude">
                  <span className="routic-numeral">{data.locationPin.latitude}</span>
                </Descriptions.Item>
                <Descriptions.Item label="Longitude">
                  <span className="routic-numeral">{data.locationPin.longitude}</span>
                </Descriptions.Item>
                <Descriptions.Item label="Accuracy">
                  <span className="routic-numeral">±{data.locationPin.accuracy ?? 0}m</span>
                </Descriptions.Item>
                <Descriptions.Item label="Captured">
                  <span className="routic-numeral">
                    {dayjs(data.locationPin.capturedAt).format('YYYY-MM-DD HH:mm')}
                  </span>
                </Descriptions.Item>
              </Descriptions>
            </Card>
          )}
        </Col>

        {/* Document Evidence Viewer with Per-Document Adjudication */}
        <Col xs={24} lg={16}>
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
                <span style={{ color: primaryInk }}>
                  Submitted Document Gallery ({docSummary.total} Files)
                </span>
                <Space size={6} wrap>
                  <Tag
                    style={{
                      backgroundColor: ROUTIC_COLORS.DEEP_NAVY,
                      color: ROUTIC_COLORS.WARM_PARCHMENT,
                      border: 'none',
                    }}
                  >
                    {docSummary.approved} Approved
                  </Tag>
                  <Tag
                    style={{
                      backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                      color: ROUTIC_COLORS.WARM_PARCHMENT,
                      border: 'none',
                    }}
                  >
                    {docSummary.rejected} Flagged
                  </Tag>
                  <Tag
                    style={{
                      backgroundColor: ROUTIC_COLORS.GOLDEN_AMBER,
                      color: ROUTIC_COLORS.CHARCOAL_INK,
                      border: 'none',
                    }}
                  >
                    {docSummary.pending} Pending
                  </Tag>
                </Space>
              </div>
            }
            variant="outlined"
            style={{
              borderRadius: 12,
              backgroundColor: cardSurface,
              borderColor: cardBorder,
            }}
          >
            {!docSummary.canFullyApprove && (
              <Alert
                type="info"
                showIcon
                style={{
                  marginBottom: 16,
                  borderRadius: 8,
                  backgroundColor: isLight
                    ? ROUTIC_COLORS.CREAM_SURFACE
                    : ROUTIC_COLORS.MIDNIGHT_BLUE,
                  borderColor: cardBorder,
                }}
                message="Partial Document Review Mode"
                description="Mark accurate documents as Approved and Flag Error on invalid documents. The case remains Pending or Retry Required until every required document is approved."
              />
            )}

            <Row gutter={[16, 16]}>
              {data.documents?.map((doc: any, index: number) => {
                const reviewState = docReviews[doc.type] || {
                  status: (doc.status as DocReviewStatus) || 'PENDING',
                  reason: doc.rejectionReason || '',
                };

                return (
                  <Col xs={24} sm={12} key={doc.type || index}>
                    <Card
                      size="small"
                      variant="outlined"
                      style={{
                        borderRadius: 10,
                        backgroundColor: isLight
                          ? ROUTIC_COLORS.CREAM_SURFACE
                          : ROUTIC_COLORS.MIDNIGHT_BLUE,
                        borderColor:
                          reviewState.status === 'REJECTED'
                            ? ROUTIC_COLORS.BRIGHT_ORANGE
                            : reviewState.status === 'APPROVED'
                              ? ROUTIC_COLORS.ROYAL_NAVY
                              : cardBorder,
                      }}
                    >
                      <div
                        style={{
                          marginBottom: 8,
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: 6,
                        }}
                      >
                        <Tag
                          style={{
                            backgroundColor: ROUTIC_COLORS.ROYAL_NAVY,
                            color: ROUTIC_COLORS.WARM_PARCHMENT,
                            border: 'none',
                            fontWeight: 600,
                            marginInlineEnd: 0,
                          }}
                        >
                          {doc.type}
                        </Tag>

                        <Space size={6} wrap>
                          {doc.status === 'APPROVED' && (
                            <Tag
                              icon={<LockOutlined />}
                              style={{
                                marginInlineEnd: 0,
                                border: `1px solid ${cardBorder}`,
                                backgroundColor: isLight
                                  ? ROUTIC_COLORS.WARM_PARCHMENT
                                  : ROUTIC_COLORS.DARK_NAVY,
                                color: secondaryInk,
                                fontSize: 11,
                              }}
                            >
                              Locked
                            </Tag>
                          )}
                          <Tag
                            icon={
                              reviewState.status === 'APPROVED' ? (
                                <CheckCircleOutlined />
                              ) : reviewState.status === 'REJECTED' ? (
                                <CloseCircleOutlined />
                              ) : (
                                <ClockCircleOutlined />
                              )
                            }
                            style={{
                              marginInlineEnd: 0,
                              border: 'none',
                              fontWeight: 600,
                              backgroundColor:
                                reviewState.status === 'APPROVED'
                                  ? ROUTIC_COLORS.DEEP_NAVY
                                  : reviewState.status === 'REJECTED'
                                    ? ROUTIC_COLORS.BRIGHT_ORANGE
                                    : ROUTIC_COLORS.GOLDEN_AMBER,
                              color:
                                reviewState.status === 'PENDING'
                                  ? ROUTIC_COLORS.CHARCOAL_INK
                                  : ROUTIC_COLORS.WARM_PARCHMENT,
                            }}
                          >
                            {reviewState.status}
                          </Tag>
                        </Space>
                      </div>

                      <div
                        style={{
                          height: 200,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          backgroundColor: isLight
                            ? ROUTIC_COLORS.WARM_PARCHMENT
                            : ROUTIC_COLORS.DARK_NAVY,
                          borderRadius: 8,
                          overflow: 'hidden',
                        }}
                      >
                        <Image
                          src={doc.url}
                          alt={doc.type}
                          style={{ maxHeight: 200, objectFit: 'contain' }}
                        />
                      </div>

                      <div
                        className="routic-numeral"
                        style={{ marginTop: 8, marginBottom: 10, fontSize: 11, color: secondaryInk }}
                      >
                        Uploaded: {dayjs(doc.uploadedAt).format('YYYY-MM-DD HH:mm')}
                      </div>

                      {/* Per-Document Review Controls */}
                      <Segmented<DocReviewStatus>
                        block
                        size="small"
                        value={reviewState.status}
                        onChange={(val) => updateDocReview(doc.type, { status: val })}
                        options={[
                          { label: 'Approve', value: 'APPROVED' },
                          { label: 'Pending', value: 'PENDING' },
                          { label: 'Flag Error', value: 'REJECTED' },
                        ]}
                      />

                      {reviewState.status === 'REJECTED' && (
                        <div style={{ marginTop: 10 }}>
                          <Input
                            size="small"
                            placeholder="Specify document error (required)..."
                            value={reviewState.reason}
                            onChange={(e) =>
                              updateDocReview(doc.type, { reason: e.target.value })
                            }
                            status={!reviewState.reason?.trim() ? 'error' : undefined}
                          />
                        </div>
                      )}
                    </Card>
                  </Col>
                );
              })}
            </Row>
          </Card>
        </Col>
      </Row>

      {/* Adjudication Modal */}
      <Modal
        title="Adjudicate Verification Case"
        open={isReviewModalVisible}
        onCancel={() => setIsReviewModalVisible(false)}
        footer={null}
        destroyOnHidden
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleReviewSubmit}
          initialValues={{ status: 'RETRY_REQUIRED' }}
        >
          {!docSummary.canFullyApprove && (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 14, borderRadius: 8 }}
              message="Full approval locked"
              description={`${docSummary.rejected} flagged and ${docSummary.pending} pending document(s) remain. Keep case as Retry Required or Pending until all requirements are met.`}
            />
          )}

          <Form.Item
            name="status"
            label="Decision Outcome"
            rules={[{ required: true, message: 'Please select an adjudication outcome' }]}
          >
            <Select
              options={[
                {
                  label: (
                    <span
                      style={{
                        color: docSummary.canFullyApprove
                          ? isLight
                            ? ROUTIC_COLORS.ROYAL_NAVY
                            : ROUTIC_COLORS.WARM_PARCHMENT
                          : ROUTIC_COLORS.COOL_GRAY,
                        fontWeight: 600,
                      }}
                    >
                      <CheckCircleOutlined /> Approve (All Documents Verified)
                    </span>
                  ),
                  value: 'APPROVED',
                  disabled: !docSummary.canFullyApprove,
                },
                {
                  label: (
                    <span style={{ color: ROUTIC_COLORS.GOLDEN_AMBER, fontWeight: 600 }}>
                      <ExclamationCircleOutlined /> Retry Required (Partial Re-upload)
                    </span>
                  ),
                  value: 'RETRY_REQUIRED',
                },
                {
                  label: (
                    <span style={{ color: secondaryInk, fontWeight: 600 }}>
                      <ClockCircleOutlined /> Keep Pending (In Review)
                    </span>
                  ),
                  value: 'PENDING',
                },
                {
                  label: (
                    <span style={{ color: ROUTIC_COLORS.BRIGHT_ORANGE, fontWeight: 600 }}>
                      <CloseCircleOutlined /> Reject Entire Case
                    </span>
                  ),
                  value: 'REJECTED',
                },
              ]}
            />
          </Form.Item>

          <Form.Item
            name="decisionReason"
            label="Decision Reason (Mandatory Audit Code)"
            rules={[
              { required: true, message: 'Decision reason is required for compliance audit' },
              { min: 5, message: 'Decision reason must be at least 5 characters long' },
            ]}
          >
            <TextArea
              rows={2}
              placeholder="e.g., NIN_SLIP approved; please re-upload a clearer DRIVERS_LICENSE_FRONT."
            />
          </Form.Item>

          <Form.Item name="reviewNotes" label="Internal Review Notes (Not Customer Visible)">
            <TextArea
              rows={2}
              placeholder="Private notes for the compliance audit trail"
            />
          </Form.Item>

          {data?.targetType === 'VEHICLE' && (
            <>
              <Divider orientation="left" plain>
                <CalendarOutlined /> Vehicle Document Expiry Dates (Admin Entered)
              </Divider>
              <Row gutter={12}>
                <Col span={12}>
                  <Form.Item name="vehicleLicenseExpiryDate" label="Vehicle License Expiry">
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="roadWorthinessExpiryDate" label="Roadworthiness Expiry">
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="insuranceExpiryDate" label="Insurance Expiry">
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="hackneyPermitExpiryDate" label="Hackney Permit Expiry (Optional)">
                    <DatePicker style={{ width: '100%' }} />
                  </Form.Item>
                </Col>
              </Row>
            </>
          )}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 16 }}>
            <Button onClick={() => setIsReviewModalVisible(false)}>Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submittingReview}
              style={{
                backgroundColor: ROUTIC_COLORS.BRIGHT_ORANGE,
                borderColor: ROUTIC_COLORS.BRIGHT_ORANGE,
              }}
            >
              Commit Adjudication
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};
