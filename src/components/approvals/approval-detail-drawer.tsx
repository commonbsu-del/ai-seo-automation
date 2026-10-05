'use client';

import React from 'react';
import {
  ApprovalReviewWorkspace,
  ApprovalReviewWorkspaceProps,
} from './approval-review-workspace';

export function ApprovalDetailDrawer(props: ApprovalReviewWorkspaceProps) {
  return <ApprovalReviewWorkspace {...props} isOverlay={true} />;
}
