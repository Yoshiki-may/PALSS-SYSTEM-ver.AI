# Direction Change Requests Contract (Gate-2)

## Table: public.direction_change_requests

### Columns
- id uuid NOT NULL
- client_id uuid NOT NULL
- org_id uuid NOT NULL
- requested_by uuid NOT NULL
- from_direction_rep_id uuid NULL
- to_direction_rep_id uuid NOT NULL
- status text NOT NULL
- approved_by uuid NULL
- created_at timestamptz NOT NULL
- decided_at timestamptz NULL

### Status Values
- pending
- approved
- rejected

## Triggers
- dcr_fill_defaults (BEFORE INSERT)
  - org_id / requested_by / from_direction_rep_id を補完
- dcr_stamp_decision (BEFORE UPDATE OF status)
  - approved_by / decided_at を補完
- dcr_apply_on_approve (AFTER UPDATE OF status)
  - approved の場合に clients.direction_rep_id を更新し、client_events を append

## App Contract (Supabase Mode)
- insert: client_id / to_direction_rep_id / status='pending' のみ
- update: status のみ (approved/rejected)
- org_id / requested_by / from_direction_rep_id / approved_by / created_at / decided_at は DB トリガーが正本
- to_direction_rep_id は NOT NULL。null/empty はアプリ側で拒否する
