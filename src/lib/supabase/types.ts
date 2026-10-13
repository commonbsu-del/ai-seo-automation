export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type ClientRole =
  | "agency_admin"
  | "agency_manager"
  | "client_admin"
  | "client_user"
  | "viewer";

export type ClientStatus =
  | "Active"
  | "Setup Required"
  | "Paused"
  | "Inactive"
  | "Archived";

export type InvitationStatus =
  | "pending"
  | "accepted"
  | "revoked"
  | "expired";

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      agent_jobs: {
        Row: {
          agent_run_id: string | null
          agent_type: string
          client_id: string
          completed_at: string | null
          created_at: string
          error_data: Json
          error_message: string | null
          id: string
          input_data: Json | null
          job_type: string
          max_retries: number
          output_data: Json | null
          priority: string
          retry_count: number
          scheduled_at: string | null
          started_at: string | null
          status: string
          updated_at: string
        }
        Insert: {
          agent_run_id?: string | null
          agent_type: string
          client_id: string
          completed_at?: string | null
          created_at?: string
          error_data?: Json
          error_message?: string | null
          id?: string
          input_data?: Json | null
          job_type: string
          max_retries?: number
          output_data?: Json | null
          priority?: string
          retry_count?: number
          scheduled_at?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Update: {
          agent_run_id?: string | null
          agent_type?: string
          client_id?: string
          completed_at?: string | null
          created_at?: string
          error_data?: Json
          error_message?: string | null
          id?: string
          input_data?: Json | null
          job_type?: string
          max_retries?: number
          output_data?: Json | null
          priority?: string
          retry_count?: number
          scheduled_at?: string | null
          started_at?: string | null
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_jobs_agent_run_id_fkey"
            columns: ["agent_run_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_jobs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_runs: {
        Row: {
          agent_type: string | null
          client_id: string
          completed_at: string | null
          created_at: string
          data_sources: string[]
          duration_ms: number | null
          error_message: string | null
          estimated_cost_usd: number | null
          id: string
          input_json: Json
          n8n_execution_id: string | null
          output_json: Json
          started_at: string
          status: string
          trigger_type: string | null
          workflow_name: string
        }
        Insert: {
          agent_type?: string | null
          client_id: string
          completed_at?: string | null
          created_at?: string
          data_sources?: string[]
          duration_ms?: number | null
          error_message?: string | null
          estimated_cost_usd?: number | null
          id?: string
          input_json?: Json
          n8n_execution_id?: string | null
          output_json?: Json
          started_at?: string
          status?: string
          trigger_type?: string | null
          workflow_name: string
        }
        Update: {
          agent_type?: string | null
          client_id?: string
          completed_at?: string | null
          created_at?: string
          data_sources?: string[]
          duration_ms?: number | null
          error_message?: string | null
          estimated_cost_usd?: number | null
          id?: string
          input_json?: Json
          n8n_execution_id?: string | null
          output_json?: Json
          started_at?: string
          status?: string
          trigger_type?: string | null
          workflow_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_runs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      client_context: {
        Row: {
          business_description: string | null
          business_type: string | null
          client_id: string
          competitors: Json
          created_at: string
          id: string
          important_pages: Json
          industry: string | null
          primary_locations: string[]
          primary_market: string | null
          priority_categories: string[]
          priority_keywords: string[]
          seo_goals: Json
          updated_at: string
        }
        Insert: {
          business_description?: string | null
          business_type?: string | null
          client_id: string
          competitors?: Json
          created_at?: string
          id?: string
          important_pages?: Json
          industry?: string | null
          primary_locations?: string[]
          primary_market?: string | null
          priority_categories?: string[]
          priority_keywords?: string[]
          seo_goals?: Json
          updated_at?: string
        }
        Update: {
          business_description?: string | null
          business_type?: string | null
          client_id?: string
          competitors?: Json
          created_at?: string
          id?: string
          important_pages?: Json
          industry?: string | null
          primary_locations?: string[]
          primary_market?: string | null
          priority_categories?: string[]
          priority_keywords?: string[]
          seo_goals?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_context_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: true
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      client_integrations: {
        Row: {
          client_id: string
          config_json: Json
          created_at: string
          credential_reference: string | null
          external_account_id: string | null
          id: string
          last_error: string | null
          last_sync_at: string | null
          last_sync_status: string | null
          provider: string
          status: string
          updated_at: string
        }
        Insert: {
          client_id: string
          config_json?: Json
          created_at?: string
          credential_reference?: string | null
          external_account_id?: string | null
          id?: string
          last_error?: string | null
          last_sync_at?: string | null
          last_sync_status?: string | null
          provider: string
          status?: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          config_json?: Json
          created_at?: string
          credential_reference?: string | null
          external_account_id?: string | null
          id?: string
          last_error?: string | null
          last_sync_at?: string | null
          last_sync_status?: string | null
          provider?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_integrations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      client_integration_credentials: {
        Row: {
          auth_mode: string
          client_id: string
          client_id_key: string | null
          created_at: string
          encrypted_access_token: string | null
          encrypted_client_secret: string | null
          encrypted_refresh_token: string | null
          id: string
          provider: string
          refresh_locked_until: string | null
          scopes: string[] | null
          store_domain: string
          token_expires_at: string | null
          updated_at: string
          version: number
        }
        Insert: {
          auth_mode: string
          client_id: string
          client_id_key?: string | null
          created_at?: string
          encrypted_access_token?: string | null
          encrypted_client_secret?: string | null
          encrypted_refresh_token?: string | null
          id?: string
          provider?: string
          refresh_locked_until?: string | null
          scopes?: string[] | null
          store_domain: string
          token_expires_at?: string | null
          updated_at?: string
          version?: number
        }
        Update: {
          auth_mode?: string
          client_id?: string
          client_id_key?: string | null
          created_at?: string
          encrypted_access_token?: string | null
          encrypted_client_secret?: string | null
          encrypted_refresh_token?: string | null
          id?: string
          provider?: string
          refresh_locked_until?: string | null
          scopes?: string[] | null
          store_domain?: string
          token_expires_at?: string | null
          updated_at?: string
          version?: number
        }
        Relationships: [
          {
            foreignKeyName: "client_integration_credentials_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      shopify_oauth_states: {
        Row: {
          client_id: string
          created_at: string
          expires_at: string
          id: string
          state: string
          store_domain: string
          used: boolean
        }
        Insert: {
          client_id: string
          created_at?: string
          expires_at: string
          id?: string
          state: string
          store_domain: string
          used?: boolean
        }
        Update: {
          client_id?: string
          created_at?: string
          expires_at?: string
          id?: string
          state?: string
          store_domain?: string
          used?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "shopify_oauth_states_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      client_invitations: {
        Row: {
          accepted_at: string | null
          client_id: string
          created_at: string
          email: string
          expires_at: string | null
          id: string
          invited_by: string | null
          role: string
          status: string
        }
        Insert: {
          accepted_at?: string | null
          client_id: string
          created_at?: string
          email: string
          expires_at?: string | null
          id?: string
          invited_by?: string | null
          role: string
          status?: string
        }
        Update: {
          accepted_at?: string | null
          client_id?: string
          created_at?: string
          email?: string
          expires_at?: string | null
          id?: string
          invited_by?: string | null
          role?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_invitations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      client_members: {
        Row: {
          active: boolean
          client_id: string
          created_at: string
          created_by: string | null
          role: string
          role_override: string | null
          user_id: string
        }
        Insert: {
          active?: boolean
          client_id: string
          created_at?: string
          created_by?: string | null
          role?: string
          role_override?: string | null
          user_id: string
        }
        Update: {
          active?: boolean
          client_id?: string
          created_at?: string
          created_by?: string | null
          role?: string
          role_override?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_members_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "client_members_profile_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      client_settings: {
        Row: {
          client_id: string
          competitor_limit: number
          country_code: string
          created_at: string
          dataforseo_batch_size: number
          dataforseo_location_code: number | null
          default_location: string | null
          id: string
          keyword_limit: number
          language_code: string
          rank_frequency: string
          report_frequency: string
          timezone: string
          updated_at: string
        }
        Insert: {
          client_id: string
          competitor_limit?: number
          country_code?: string
          created_at?: string
          dataforseo_batch_size?: number
          dataforseo_location_code?: number | null
          default_location?: string | null
          id?: string
          keyword_limit?: number
          language_code?: string
          rank_frequency?: string
          report_frequency?: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          competitor_limit?: number
          country_code?: string
          created_at?: string
          dataforseo_batch_size?: number
          dataforseo_location_code?: number | null
          default_location?: string | null
          id?: string
          keyword_limit?: number
          language_code?: string
          rank_frequency?: string
          report_frequency?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "client_settings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: true
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      clients: {
        Row: {
          client_code: string
          created_at: string
          id: string
          name: string
          slug: string
          status: string
          timezone: string
          updated_at: string
          website_url: string | null
        }
        Insert: {
          client_code: string
          created_at?: string
          id?: string
          name: string
          slug: string
          status?: string
          timezone?: string
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          client_code?: string
          created_at?: string
          id?: string
          name?: string
          slug?: string
          status?: string
          timezone?: string
          updated_at?: string
          website_url?: string | null
        }
        Relationships: []
      }
      collections: {
        Row: {
          client_id: string
          created_at: string
          description: string | null
          fetched_at: string | null
          handle: string | null
          id: string
          seo_description: string | null
          seo_title: string | null
          shopify_collection_id: string
          source: string
          title: string
          updated_at: string
          url: string | null
        }
        Insert: {
          client_id: string
          created_at?: string
          description?: string | null
          fetched_at?: string | null
          handle?: string | null
          id?: string
          seo_description?: string | null
          seo_title?: string | null
          shopify_collection_id: string
          source?: string
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          client_id?: string
          created_at?: string
          description?: string | null
          fetched_at?: string | null
          handle?: string | null
          id?: string
          seo_description?: string | null
          seo_title?: string | null
          shopify_collection_id?: string
          source?: string
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "collections_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      competitor_snapshots: {
        Row: {
          backlinks_count: number | null
          client_id: string
          competitor_id: string
          content_changes: Json | null
          created_at: string
          domain_authority: number | null
          estimated_traffic: number | null
          fetched_at: string
          id: string
          indexed_pages: number | null
          ranking_changes: Json | null
          ranking_keywords: number | null
          raw_payload: Json | null
          snapshot_date: string
          source: string | null
          top_keywords: Json | null
          top_pages: Json | null
        }
        Insert: {
          backlinks_count?: number | null
          client_id: string
          competitor_id: string
          content_changes?: Json | null
          created_at?: string
          domain_authority?: number | null
          estimated_traffic?: number | null
          fetched_at?: string
          id?: string
          indexed_pages?: number | null
          ranking_changes?: Json | null
          ranking_keywords?: number | null
          raw_payload?: Json | null
          snapshot_date?: string
          source?: string | null
          top_keywords?: Json | null
          top_pages?: Json | null
        }
        Update: {
          backlinks_count?: number | null
          client_id?: string
          competitor_id?: string
          content_changes?: Json | null
          created_at?: string
          domain_authority?: number | null
          estimated_traffic?: number | null
          fetched_at?: string
          id?: string
          indexed_pages?: number | null
          ranking_changes?: Json | null
          ranking_keywords?: number | null
          raw_payload?: Json | null
          snapshot_date?: string
          source?: string | null
          top_keywords?: Json | null
          top_pages?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "competitor_snapshots_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "competitor_snapshots_competitor_id_fkey"
            columns: ["competitor_id"]
            isOneToOne: false
            referencedRelation: "competitors"
            referencedColumns: ["id"]
          },
        ]
      }
      competitors: {
        Row: {
          client_id: string
          competitor_type: string | null
          created_at: string
          domain: string
          id: string
          metadata: Json | null
          name: string
          source: string | null
          status: string | null
          updated_at: string
          website_url: string | null
        }
        Insert: {
          client_id: string
          competitor_type?: string | null
          created_at?: string
          domain: string
          id?: string
          metadata?: Json | null
          name: string
          source?: string | null
          status?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Update: {
          client_id?: string
          competitor_type?: string | null
          created_at?: string
          domain?: string
          id?: string
          metadata?: Json | null
          name?: string
          source?: string | null
          status?: string | null
          updated_at?: string
          website_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "competitors_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      gsc_monthly_comparisons: {
        Row: {
          change_tags: string[]
          change_type: string
          click_change: number
          click_change_percent: number | null
          client_id: string
          comparison_type: string
          created_at: string
          ctr_change: number | null
          current_clicks: number
          current_ctr: number | null
          current_impressions: number
          current_period_end: string
          current_period_start: string
          current_position: number | null
          entity_id: string | null
          entity_title: string | null
          entity_type: string | null
          id: string
          impression_change: number
          keyword: string | null
          keyword_id: string
          position_change: number | null
          previous_clicks: number
          previous_ctr: number | null
          previous_impressions: number
          previous_period_end: string
          previous_period_start: string
          previous_position: number | null
          priority: string
          ranking_url: string | null
          updated_at: string
        }
        Insert: {
          change_tags?: string[]
          change_type: string
          click_change?: number
          click_change_percent?: number | null
          client_id: string
          comparison_type?: string
          created_at?: string
          ctr_change?: number | null
          current_clicks?: number
          current_ctr?: number | null
          current_impressions?: number
          current_period_end: string
          current_period_start: string
          current_position?: number | null
          entity_id?: string | null
          entity_title?: string | null
          entity_type?: string | null
          id?: string
          impression_change?: number
          keyword?: string | null
          keyword_id: string
          position_change?: number | null
          previous_clicks?: number
          previous_ctr?: number | null
          previous_impressions?: number
          previous_period_end: string
          previous_period_start: string
          previous_position?: number | null
          priority: string
          ranking_url?: string | null
          updated_at?: string
        }
        Update: {
          change_tags?: string[]
          change_type?: string
          click_change?: number
          click_change_percent?: number | null
          client_id?: string
          comparison_type?: string
          created_at?: string
          ctr_change?: number | null
          current_clicks?: number
          current_ctr?: number | null
          current_impressions?: number
          current_period_end?: string
          current_period_start?: string
          current_position?: number | null
          entity_id?: string | null
          entity_title?: string | null
          entity_type?: string | null
          id?: string
          impression_change?: number
          keyword?: string | null
          keyword_id?: string
          position_change?: number | null
          previous_clicks?: number
          previous_ctr?: number | null
          previous_impressions?: number
          previous_period_end?: string
          previous_period_start?: string
          previous_position?: number | null
          priority?: string
          ranking_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "gsc_monthly_comparisons_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "gsc_monthly_comparisons_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "keywords"
            referencedColumns: ["id"]
          },
        ]
      }
      keyword_cluster_members: {
        Row: {
          assigned_by: string | null
          client_id: string
          cluster_id: string
          created_at: string
          id: string
          is_primary: boolean | null
          keyword_id: string
          relevance_score: number | null
        }
        Insert: {
          assigned_by?: string | null
          client_id: string
          cluster_id: string
          created_at?: string
          id?: string
          is_primary?: boolean | null
          keyword_id: string
          relevance_score?: number | null
        }
        Update: {
          assigned_by?: string | null
          client_id?: string
          cluster_id?: string
          created_at?: string
          id?: string
          is_primary?: boolean | null
          keyword_id?: string
          relevance_score?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "keyword_cluster_members_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keyword_cluster_members_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "keyword_clusters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keyword_cluster_members_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "keywords"
            referencedColumns: ["id"]
          },
        ]
      }
      keyword_clusters: {
        Row: {
          client_id: string
          cluster_type: string | null
          created_at: string
          description: string | null
          id: string
          metadata: Json | null
          name: string
          parent_cluster_id: string | null
          priority: number | null
          slug: string
          target_url: string | null
          updated_at: string
        }
        Insert: {
          client_id: string
          cluster_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          name: string
          parent_cluster_id?: string | null
          priority?: number | null
          slug: string
          target_url?: string | null
          updated_at?: string
        }
        Update: {
          client_id?: string
          cluster_type?: string | null
          created_at?: string
          description?: string | null
          id?: string
          metadata?: Json | null
          name?: string
          parent_cluster_id?: string | null
          priority?: number | null
          slug?: string
          target_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "keyword_clusters_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      keyword_imports: {
        Row: {
          batch_tag: string | null
          client_id: string
          column_mapping: Json | null
          completed_at: string | null
          created_at: string
          file_hash: string | null
          file_name: string | null
          id: string
          metadata: Json | null
          rows_imported: number | null
          rows_skipped: number | null
          rows_total: number | null
          rows_updated: number | null
          seed_topic: string | null
          source_id: string | null
          started_at: string | null
          status: string | null
          storage_path: string | null
          updated_at: string
        }
        Insert: {
          batch_tag?: string | null
          client_id: string
          column_mapping?: Json | null
          completed_at?: string | null
          created_at?: string
          file_hash?: string | null
          file_name?: string | null
          id?: string
          metadata?: Json | null
          rows_imported?: number | null
          rows_skipped?: number | null
          rows_total?: number | null
          rows_updated?: number | null
          seed_topic?: string | null
          source_id?: string | null
          started_at?: string | null
          status?: string | null
          storage_path?: string | null
          updated_at?: string
        }
        Update: {
          batch_tag?: string | null
          client_id?: string
          column_mapping?: Json | null
          completed_at?: string | null
          created_at?: string
          file_hash?: string | null
          file_name?: string | null
          id?: string
          metadata?: Json | null
          rows_imported?: number | null
          rows_skipped?: number | null
          rows_total?: number | null
          rows_updated?: number | null
          seed_topic?: string | null
          source_id?: string | null
          started_at?: string | null
          status?: string | null
          storage_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "keyword_imports_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keyword_imports_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "keyword_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      keyword_metrics: {
        Row: {
          average_position: number | null
          clicks: number | null
          client_id: string
          competition: string | null
          competition_index: number | null
          country_code: string | null
          cpc: number | null
          created_at: string
          ctr: number | null
          fetched_at: string
          id: string
          impressions: number | null
          keyword_difficulty: number | null
          keyword_id: string
          language_code: string | null
          period_end: string | null
          period_start: string | null
          raw_payload: Json | null
          search_engine: string | null
          search_volume: number | null
          source_id: string | null
        }
        Insert: {
          average_position?: number | null
          clicks?: number | null
          client_id: string
          competition?: string | null
          competition_index?: number | null
          country_code?: string | null
          cpc?: number | null
          created_at?: string
          ctr?: number | null
          fetched_at?: string
          id?: string
          impressions?: number | null
          keyword_difficulty?: number | null
          keyword_id: string
          language_code?: string | null
          period_end?: string | null
          period_start?: string | null
          raw_payload?: Json | null
          search_engine?: string | null
          search_volume?: number | null
          source_id?: string | null
        }
        Update: {
          average_position?: number | null
          clicks?: number | null
          client_id?: string
          competition?: string | null
          competition_index?: number | null
          country_code?: string | null
          cpc?: number | null
          created_at?: string
          ctr?: number | null
          fetched_at?: string
          id?: string
          impressions?: number | null
          keyword_difficulty?: number | null
          keyword_id?: string
          language_code?: string | null
          period_end?: string | null
          period_start?: string | null
          raw_payload?: Json | null
          search_engine?: string | null
          search_volume?: number | null
          source_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "keyword_metrics_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keyword_metrics_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "keywords"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keyword_metrics_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "keyword_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      keyword_product_mapping: {
        Row: {
          client_id: string
          collection_id: string | null
          created_at: string
          id: string
          is_approved: boolean | null
          is_primary: boolean | null
          keyword_id: string
          mapped_by: string | null
          notes: string | null
          page_id: string | null
          product_id: string | null
          relevance_score: number | null
          target_type: string
          updated_at: string
        }
        Insert: {
          client_id: string
          collection_id?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean | null
          is_primary?: boolean | null
          keyword_id: string
          mapped_by?: string | null
          notes?: string | null
          page_id?: string | null
          product_id?: string | null
          relevance_score?: number | null
          target_type: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          collection_id?: string | null
          created_at?: string
          id?: string
          is_approved?: boolean | null
          is_primary?: boolean | null
          keyword_id?: string
          mapped_by?: string | null
          notes?: string | null
          page_id?: string | null
          product_id?: string | null
          relevance_score?: number | null
          target_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "keyword_product_mapping_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keyword_product_mapping_collection_id_fkey"
            columns: ["collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keyword_product_mapping_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "keywords"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keyword_product_mapping_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keyword_product_mapping_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      keyword_sources: {
        Row: {
          client_id: string
          created_at: string
          description: string | null
          id: string
          name: string
          source_type: string
          updated_at: string
        }
        Insert: {
          client_id: string
          created_at?: string
          description?: string | null
          id?: string
          name: string
          source_type: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          description?: string | null
          id?: string
          name?: string
          source_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "keyword_sources_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      keywords: {
        Row: {
          category: string | null
          client_id: string
          created_at: string
          discovery_method: string | null
          id: string
          import_id: string | null
          intent: string | null
          intent_confidence: number | null
          is_branded: boolean | null
          is_tracked: boolean | null
          keyword: string
          keyword_normalized: string
          latest_cpc: number | null
          latest_keyword_difficulty: number | null
          latest_metrics_at: string | null
          latest_search_volume: number | null
          notes: string | null
          priority: number | null
          seed_topic: string | null
          source_data: Json | null
          source_id: string | null
          status: string | null
          tags: string[] | null
          target_category: string | null
          target_url: string | null
          updated_at: string
        }
        Insert: {
          category?: string | null
          client_id: string
          created_at?: string
          discovery_method?: string | null
          id?: string
          import_id?: string | null
          intent?: string | null
          intent_confidence?: number | null
          is_branded?: boolean | null
          is_tracked?: boolean | null
          keyword: string
          keyword_normalized: string
          latest_cpc?: number | null
          latest_keyword_difficulty?: number | null
          latest_metrics_at?: string | null
          latest_search_volume?: number | null
          notes?: string | null
          priority?: number | null
          seed_topic?: string | null
          source_data?: Json | null
          source_id?: string | null
          status?: string | null
          tags?: string[] | null
          target_category?: string | null
          target_url?: string | null
          updated_at?: string
        }
        Update: {
          category?: string | null
          client_id?: string
          created_at?: string
          discovery_method?: string | null
          id?: string
          import_id?: string | null
          intent?: string | null
          intent_confidence?: number | null
          is_branded?: boolean | null
          is_tracked?: boolean | null
          keyword?: string
          keyword_normalized?: string
          latest_cpc?: number | null
          latest_keyword_difficulty?: number | null
          latest_metrics_at?: string | null
          latest_search_volume?: number | null
          notes?: string | null
          priority?: number | null
          seed_topic?: string | null
          source_data?: Json | null
          source_id?: string | null
          status?: string | null
          tags?: string[] | null
          target_category?: string | null
          target_url?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "keywords_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keywords_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "keyword_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "keywords_source_id_fkey"
            columns: ["source_id"]
            isOneToOne: false
            referencedRelation: "keyword_sources"
            referencedColumns: ["id"]
          },
        ]
      }
      page_analytics: {
        Row: {
          average_engagement_time: number | null
          client_id: string
          conversions: number
          created_at: string
          date: string
          engagement_rate: number | null
          entity_id: string | null
          entity_title: string | null
          entity_type: string | null
          fetched_at: string | null
          id: string
          organic_sessions: number
          organic_users: number
          page_url: string
          source: string
          updated_at: string
        }
        Insert: {
          average_engagement_time?: number | null
          client_id: string
          conversions?: number
          created_at?: string
          date: string
          engagement_rate?: number | null
          entity_id?: string | null
          entity_title?: string | null
          entity_type?: string | null
          fetched_at?: string | null
          id?: string
          organic_sessions?: number
          organic_users?: number
          page_url: string
          source?: string
          updated_at?: string
        }
        Update: {
          average_engagement_time?: number | null
          client_id?: string
          conversions?: number
          created_at?: string
          date?: string
          engagement_rate?: number | null
          entity_id?: string | null
          entity_title?: string | null
          entity_type?: string | null
          fetched_at?: string | null
          id?: string
          organic_sessions?: number
          organic_users?: number
          page_url?: string
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "page_analytics_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      pages: {
        Row: {
          client_id: string
          content: string | null
          created_at: string
          fetched_at: string | null
          id: string
          page_type: string
          seo_description: string | null
          seo_title: string | null
          source: string
          title: string | null
          updated_at: string
          url: string
        }
        Insert: {
          client_id: string
          content?: string | null
          created_at?: string
          fetched_at?: string | null
          id?: string
          page_type?: string
          seo_description?: string | null
          seo_title?: string | null
          source?: string
          title?: string | null
          updated_at?: string
          url: string
        }
        Update: {
          client_id?: string
          content?: string | null
          created_at?: string
          fetched_at?: string | null
          id?: string
          page_type?: string
          seo_description?: string | null
          seo_title?: string | null
          source?: string
          title?: string | null
          updated_at?: string
          url?: string
        }
        Relationships: [
          {
            foreignKeyName: "pages_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          attributes: Json
          client_id: string
          created_at: string
          description: string | null
          fetched_at: string | null
          handle: string | null
          id: string
          images: Json
          product_type: string | null
          seo_description: string | null
          seo_title: string | null
          shopify_product_id: string
          source: string
          status: string | null
          tags: Json
          title: string
          updated_at: string
          url: string | null
          vendor: string | null
        }
        Insert: {
          attributes?: Json
          client_id: string
          created_at?: string
          description?: string | null
          fetched_at?: string | null
          handle?: string | null
          id?: string
          images?: Json
          product_type?: string | null
          seo_description?: string | null
          seo_title?: string | null
          shopify_product_id: string
          source?: string
          status?: string | null
          tags?: Json
          title: string
          updated_at?: string
          url?: string | null
          vendor?: string | null
        }
        Update: {
          attributes?: Json
          client_id?: string
          created_at?: string
          description?: string | null
          fetched_at?: string | null
          handle?: string | null
          id?: string
          images?: Json
          product_type?: string | null
          seo_description?: string | null
          seo_title?: string | null
          shopify_product_id?: string
          source?: string
          status?: string | null
          tags?: Json
          title?: string
          updated_at?: string
          url?: string | null
          vendor?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          created_at: string
          full_name: string | null
          id: string
          role: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          created_at?: string
          full_name?: string | null
          id: string
          role?: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          created_at?: string
          full_name?: string | null
          id?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      rankings: {
        Row: {
          checked_at: string
          checked_on: string
          client_id: string
          competitors: Json
          country_code: string
          created_at: string
          device: string
          id: string
          keyword_id: string
          language_code: string
          location_code: string
          page_id: string | null
          position: number | null
          previous_position: number | null
          product_id: string | null
          ranking_domain: string | null
          ranking_url: string | null
          search_engine: string
          serp_features: Json
          source: string
        }
        Insert: {
          checked_at?: string
          checked_on?: string
          client_id: string
          competitors?: Json
          country_code?: string
          created_at?: string
          device?: string
          id?: string
          keyword_id: string
          language_code?: string
          location_code?: string
          page_id?: string | null
          position?: number | null
          previous_position?: number | null
          product_id?: string | null
          ranking_domain?: string | null
          ranking_url?: string | null
          search_engine?: string
          serp_features?: Json
          source?: string
        }
        Update: {
          checked_at?: string
          checked_on?: string
          client_id?: string
          competitors?: Json
          country_code?: string
          created_at?: string
          device?: string
          id?: string
          keyword_id?: string
          language_code?: string
          location_code?: string
          page_id?: string | null
          position?: number | null
          previous_position?: number | null
          product_id?: string | null
          ranking_domain?: string | null
          ranking_url?: string | null
          search_engine?: string
          serp_features?: Json
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "rankings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rankings_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "keywords"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rankings_page_id_fkey"
            columns: ["page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "rankings_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_actions: {
        Row: {
          action_type: string
          agent_run_id: string | null
          approval_id: string | null
          client_id: string
          created_at: string
          entity_id: string | null
          entity_type: string | null
          executed_at: string | null
          executed_by: string | null
          executed_by_agent: string | null
          execution_message: string | null
          execution_status: string
          field_name: string | null
          finding_id: string | null
          id: string
          new_value: string | null
          old_value: string | null
          result_data: Json | null
          task_id: string | null
          updated_at: string
        }
        Insert: {
          action_type: string
          agent_run_id?: string | null
          approval_id?: string | null
          client_id: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          executed_at?: string | null
          executed_by?: string | null
          executed_by_agent?: string | null
          execution_message?: string | null
          execution_status?: string
          field_name?: string | null
          finding_id?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          result_data?: Json | null
          task_id?: string | null
          updated_at?: string
        }
        Update: {
          action_type?: string
          agent_run_id?: string | null
          approval_id?: string | null
          client_id?: string
          created_at?: string
          entity_id?: string | null
          entity_type?: string | null
          executed_at?: string | null
          executed_by?: string | null
          executed_by_agent?: string | null
          execution_message?: string | null
          execution_status?: string
          field_name?: string | null
          finding_id?: string | null
          id?: string
          new_value?: string | null
          old_value?: string | null
          result_data?: Json | null
          task_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_actions_agent_run_id_fkey"
            columns: ["agent_run_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_actions_approval_fk"
            columns: ["client_id", "approval_id"]
            isOneToOne: false
            referencedRelation: "seo_approvals"
            referencedColumns: ["client_id", "id"]
          },
          {
            foreignKeyName: "seo_actions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_actions_executed_by_fkey"
            columns: ["executed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_actions_finding_fk"
            columns: ["client_id", "finding_id"]
            isOneToOne: false
            referencedRelation: "seo_findings"
            referencedColumns: ["client_id", "id"]
          },
          {
            foreignKeyName: "seo_actions_task_fk"
            columns: ["client_id", "task_id"]
            isOneToOne: false
            referencedRelation: "seo_tasks"
            referencedColumns: ["client_id", "id"]
          },
        ]
      }
      seo_api_cost_log: {
        Row: {
          attempt: number
          client_id: string | null
          cost: number
          domain: string | null
          endpoint: string | null
          fetched_at: string
          http_status: number | null
          id: string
          keyword: string | null
          language_code: string | null
          location_code: number | null
          n8n_execution_id: string | null
          outcome: string
          provider: string
          request_type: string
          result_count: number | null
          status_code: number | null
          status_message: string | null
          target: string | null
          task_id: string | null
          task_status_code: number | null
          task_status_message: string | null
        }
        Insert: {
          attempt?: number
          client_id?: string | null
          cost?: number
          domain?: string | null
          endpoint?: string | null
          fetched_at?: string
          http_status?: number | null
          id?: string
          keyword?: string | null
          language_code?: string | null
          location_code?: number | null
          n8n_execution_id?: string | null
          outcome: string
          provider?: string
          request_type: string
          result_count?: number | null
          status_code?: number | null
          status_message?: string | null
          target?: string | null
          task_id?: string | null
          task_status_code?: number | null
          task_status_message?: string | null
        }
        Update: {
          attempt?: number
          client_id?: string | null
          cost?: number
          domain?: string | null
          endpoint?: string | null
          fetched_at?: string
          http_status?: number | null
          id?: string
          keyword?: string | null
          language_code?: string | null
          location_code?: number | null
          n8n_execution_id?: string | null
          outcome?: string
          provider?: string
          request_type?: string
          result_count?: number | null
          status_code?: number | null
          status_message?: string | null
          target?: string | null
          task_id?: string | null
          task_status_code?: number | null
          task_status_message?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_api_cost_log_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_approval_history: {
        Row: {
          actor_user_id: string | null
          approval_id: string
          client_id: string
          created_at: string
          event_type: string
          from_status: string | null
          id: string
          metadata: Json
          new_value: Json
          note: string | null
          old_value: Json
          source: string
          task_id: string
          to_status: string | null
        }
        Insert: {
          actor_user_id?: string | null
          approval_id: string
          client_id: string
          created_at?: string
          event_type: string
          from_status?: string | null
          id?: string
          metadata?: Json
          new_value?: Json
          note?: string | null
          old_value?: Json
          source?: string
          task_id: string
          to_status?: string | null
        }
        Update: {
          actor_user_id?: string | null
          approval_id?: string
          client_id?: string
          created_at?: string
          event_type?: string
          from_status?: string | null
          id?: string
          metadata?: Json
          new_value?: Json
          note?: string | null
          old_value?: Json
          source?: string
          task_id?: string
          to_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_approval_history_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_approval_history_approval_fk"
            columns: ["client_id", "approval_id"]
            isOneToOne: false
            referencedRelation: "seo_approvals"
            referencedColumns: ["client_id", "id"]
          },
          {
            foreignKeyName: "seo_approval_history_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_approval_history_task_fk"
            columns: ["client_id", "task_id"]
            isOneToOne: false
            referencedRelation: "seo_tasks"
            referencedColumns: ["client_id", "id"]
          },
        ]
      }
      seo_approvals: {
        Row: {
          action_created: boolean
          agent_run_id: string | null
          approval_type: string
          approval_version: number
          change_reason: string | null
          client_id: string
          confidence: number | null
          created_at: string
          edited_value: string | null
          entity_id: string | null
          entity_type: string | null
          evidence: Json
          field_name: string | null
          id: string
          metadata: Json
          new_value: string | null
          old_value: string | null
          requested_at: string
          requested_by_agent: string | null
          requested_changes: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          reviewer_notes: string | null
          risk_level: string | null
          risk_reason: string | null
          status: string
          task_id: string
          updated_at: string
        }
        Insert: {
          action_created?: boolean
          agent_run_id?: string | null
          approval_type?: string
          approval_version?: number
          change_reason?: string | null
          client_id: string
          confidence?: number | null
          created_at?: string
          edited_value?: string | null
          entity_id?: string | null
          entity_type?: string | null
          evidence?: Json
          field_name?: string | null
          id?: string
          metadata?: Json
          new_value?: string | null
          old_value?: string | null
          requested_at?: string
          requested_by_agent?: string | null
          requested_changes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          risk_level?: string | null
          risk_reason?: string | null
          status?: string
          task_id: string
          updated_at?: string
        }
        Update: {
          action_created?: boolean
          agent_run_id?: string | null
          approval_type?: string
          approval_version?: number
          change_reason?: string | null
          client_id?: string
          confidence?: number | null
          created_at?: string
          edited_value?: string | null
          entity_id?: string | null
          entity_type?: string | null
          evidence?: Json
          field_name?: string | null
          id?: string
          metadata?: Json
          new_value?: string | null
          old_value?: string | null
          requested_at?: string
          requested_by_agent?: string | null
          requested_changes?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          reviewer_notes?: string | null
          risk_level?: string | null
          risk_reason?: string | null
          status?: string
          task_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_approvals_agent_run_id_fkey"
            columns: ["agent_run_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_approvals_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_approvals_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_approvals_task_fk"
            columns: ["client_id", "task_id"]
            isOneToOne: false
            referencedRelation: "seo_tasks"
            referencedColumns: ["client_id", "id"]
          },
        ]
      }
      seo_competitor_keyword_snapshots: {
        Row: {
          captured_at: string
          client_id: string
          competitor_domain: string
          competitor_id: string
          id: string
          keyword: string
          keyword_difficulty: number | null
          position: number | null
          search_intent: string | null
          search_volume: number | null
          snapshot_id: string
          url: string | null
        }
        Insert: {
          captured_at?: string
          client_id: string
          competitor_domain: string
          competitor_id: string
          id?: string
          keyword: string
          keyword_difficulty?: number | null
          position?: number | null
          search_intent?: string | null
          search_volume?: number | null
          snapshot_id: string
          url?: string | null
        }
        Update: {
          captured_at?: string
          client_id?: string
          competitor_domain?: string
          competitor_id?: string
          id?: string
          keyword?: string
          keyword_difficulty?: number | null
          position?: number | null
          search_intent?: string | null
          search_volume?: number | null
          snapshot_id?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_competitor_keyword_snapshots_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_competitor_keyword_snapshots_competitor_id_fkey"
            columns: ["competitor_id"]
            isOneToOne: false
            referencedRelation: "seo_competitors"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_competitor_keyword_snapshots_snapshot_id_fkey"
            columns: ["snapshot_id"]
            isOneToOne: false
            referencedRelation: "seo_competitor_snapshots"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_competitor_keywords: {
        Row: {
          client_id: string
          competition: number | null
          competition_level: string | null
          competitor_domain: string
          competitor_name: string | null
          cpc: number | null
          created_at: string | null
          fetched_at: string | null
          id: string
          keyword: string
          keyword_difficulty: number | null
          keyword_id: string | null
          keyword_priority: string | null
          language_code: string | null
          location_code: number
          position: number | null
          previous_position: number | null
          search_intent: string | null
          search_volume: number | null
          serp_features: Json | null
          source: string | null
          title: string | null
          updated_at: string | null
          url: string | null
        }
        Insert: {
          client_id: string
          competition?: number | null
          competition_level?: string | null
          competitor_domain: string
          competitor_name?: string | null
          cpc?: number | null
          created_at?: string | null
          fetched_at?: string | null
          id?: string
          keyword: string
          keyword_difficulty?: number | null
          keyword_id?: string | null
          keyword_priority?: string | null
          language_code?: string | null
          location_code: number
          position?: number | null
          previous_position?: number | null
          search_intent?: string | null
          search_volume?: number | null
          serp_features?: Json | null
          source?: string | null
          title?: string | null
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          client_id?: string
          competition?: number | null
          competition_level?: string | null
          competitor_domain?: string
          competitor_name?: string | null
          cpc?: number | null
          created_at?: string | null
          fetched_at?: string | null
          id?: string
          keyword?: string
          keyword_difficulty?: number | null
          keyword_id?: string | null
          keyword_priority?: string | null
          language_code?: string | null
          location_code?: number
          position?: number | null
          previous_position?: number | null
          search_intent?: string | null
          search_volume?: number | null
          serp_features?: Json | null
          source?: string | null
          title?: string | null
          updated_at?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_competitor_keywords_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_competitor_keywords_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "seo_keyword_metrics"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_competitor_snapshots: {
        Row: {
          client_id: string
          competitor_domain: string
          competitor_id: string
          created_at: string
          estimated_traffic: number | null
          fetched_at: string
          gains: Json
          id: string
          keyword_count: number
          losses: Json
          metadata: Json
          n8n_execution_id: string | null
          snapshot_date: string
          top_10_count: number
          top_20_count: number
          top_3_count: number
          top_pages: Json
        }
        Insert: {
          client_id: string
          competitor_domain: string
          competitor_id: string
          created_at?: string
          estimated_traffic?: number | null
          fetched_at?: string
          gains?: Json
          id?: string
          keyword_count?: number
          losses?: Json
          metadata?: Json
          n8n_execution_id?: string | null
          snapshot_date?: string
          top_10_count?: number
          top_20_count?: number
          top_3_count?: number
          top_pages?: Json
        }
        Update: {
          client_id?: string
          competitor_domain?: string
          competitor_id?: string
          created_at?: string
          estimated_traffic?: number | null
          fetched_at?: string
          gains?: Json
          id?: string
          keyword_count?: number
          losses?: Json
          metadata?: Json
          n8n_execution_id?: string | null
          snapshot_date?: string
          top_10_count?: number
          top_20_count?: number
          top_3_count?: number
          top_pages?: Json
        }
        Relationships: [
          {
            foreignKeyName: "seo_competitor_snapshots_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_competitor_snapshots_competitor_id_fkey"
            columns: ["competitor_id"]
            isOneToOne: false
            referencedRelation: "seo_competitors"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_competitor_urls: {
        Row: {
          client_id: string
          competitor_domain: string
          competitor_id: string | null
          created_at: string
          first_seen_at: string
          id: string
          last_changed_at: string | null
          last_seen_at: string
          lastmod: string | null
          metadata: Json
          previous_lastmod: string | null
          status: string
          updated_at: string
          url: string
          url_type: string
        }
        Insert: {
          client_id: string
          competitor_domain: string
          competitor_id?: string | null
          created_at?: string
          first_seen_at?: string
          id?: string
          last_changed_at?: string | null
          last_seen_at?: string
          lastmod?: string | null
          metadata?: Json
          previous_lastmod?: string | null
          status?: string
          updated_at?: string
          url: string
          url_type?: string
        }
        Update: {
          client_id?: string
          competitor_domain?: string
          competitor_id?: string | null
          created_at?: string
          first_seen_at?: string
          id?: string
          last_changed_at?: string | null
          last_seen_at?: string
          lastmod?: string | null
          metadata?: Json
          previous_lastmod?: string | null
          status?: string
          updated_at?: string
          url?: string
          url_type?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_competitor_urls_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_competitor_urls_competitor_id_fkey"
            columns: ["competitor_id"]
            isOneToOne: false
            referencedRelation: "seo_competitors"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_competitors: {
        Row: {
          client_id: string
          competitor_name: string
          competitor_type: string | null
          created_at: string | null
          domain: string
          id: string
          last_synced_at: string | null
          notes: string | null
          source: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          client_id: string
          competitor_name: string
          competitor_type?: string | null
          created_at?: string | null
          domain: string
          id?: string
          last_synced_at?: string | null
          notes?: string | null
          source?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          client_id?: string
          competitor_name?: string
          competitor_type?: string | null
          created_at?: string | null
          domain?: string
          id?: string
          last_synced_at?: string | null
          notes?: string | null
          source?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_competitors_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_findings: {
        Row: {
          agent_run_id: string | null
          agent_type: string
          client_id: string
          collection_id: string | null
          competitor_id: string | null
          confidence: number | null
          created_at: string
          description: string | null
          detected_at: string
          entity_key: string | null
          entity_label: string | null
          entity_type: string | null
          evidence: Json
          finding_type: string
          fingerprint: string | null
          id: string
          keyword_id: string | null
          model: string | null
          n8n_execution_id: string | null
          opportunity_type: string | null
          page_id: string | null
          priority: string
          priority_rank: number | null
          priority_score: number | null
          processed_at: string | null
          processor_version: string | null
          product_id: string | null
          recommendation: string | null
          resolution_notes: string | null
          resolved_at: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          severity: string | null
          source: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          agent_run_id?: string | null
          agent_type: string
          client_id: string
          collection_id?: string | null
          competitor_id?: string | null
          confidence?: number | null
          created_at?: string
          description?: string | null
          detected_at?: string
          entity_key?: string | null
          entity_label?: string | null
          entity_type?: string | null
          evidence?: Json
          finding_type: string
          fingerprint?: string | null
          id?: string
          keyword_id?: string | null
          model?: string | null
          n8n_execution_id?: string | null
          opportunity_type?: string | null
          page_id?: string | null
          priority?: string
          priority_rank?: number | null
          priority_score?: number | null
          processed_at?: string | null
          processor_version?: string | null
          product_id?: string | null
          recommendation?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string | null
          source?: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          agent_run_id?: string | null
          agent_type?: string
          client_id?: string
          collection_id?: string | null
          competitor_id?: string | null
          confidence?: number | null
          created_at?: string
          description?: string | null
          detected_at?: string
          entity_key?: string | null
          entity_label?: string | null
          entity_type?: string | null
          evidence?: Json
          finding_type?: string
          fingerprint?: string | null
          id?: string
          keyword_id?: string | null
          model?: string | null
          n8n_execution_id?: string | null
          opportunity_type?: string | null
          page_id?: string | null
          priority?: string
          priority_rank?: number | null
          priority_score?: number | null
          processed_at?: string | null
          processor_version?: string | null
          product_id?: string | null
          recommendation?: string | null
          resolution_notes?: string | null
          resolved_at?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          severity?: string | null
          source?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_findings_agent_run_id_fkey"
            columns: ["agent_run_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_findings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_findings_collection_fk"
            columns: ["client_id", "collection_id"]
            isOneToOne: false
            referencedRelation: "collections"
            referencedColumns: ["client_id", "id"]
          },
          {
            foreignKeyName: "seo_findings_competitor_fk"
            columns: ["client_id", "competitor_id"]
            isOneToOne: false
            referencedRelation: "competitors"
            referencedColumns: ["client_id", "id"]
          },
          {
            foreignKeyName: "seo_findings_keyword_fk"
            columns: ["client_id", "keyword_id"]
            isOneToOne: false
            referencedRelation: "keywords"
            referencedColumns: ["client_id", "id"]
          },
          {
            foreignKeyName: "seo_findings_page_fk"
            columns: ["client_id", "page_id"]
            isOneToOne: false
            referencedRelation: "pages"
            referencedColumns: ["client_id", "id"]
          },
          {
            foreignKeyName: "seo_findings_product_fk"
            columns: ["client_id", "product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["client_id", "id"]
          },
          {
            foreignKeyName: "seo_findings_reviewed_by_fkey"
            columns: ["reviewed_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_keyword_ideas: {
        Row: {
          client_id: string
          competition: number | null
          competition_level: string | null
          core_keyword: string | null
          cpc: number | null
          created_at: string
          depth: number | null
          fetched_at: string
          id: string
          idea_source: string
          keyword: string
          keyword_difficulty: number | null
          keyword_priority: string | null
          language_code: string
          location_code: number
          rank: number | null
          related_keywords: Json | null
          relevance: number | null
          search_intent: string | null
          search_volume: number | null
          seed_keyword: string
          source: string
          suggestion_type: string | null
          trend: Json | null
          updated_at: string
        }
        Insert: {
          client_id: string
          competition?: number | null
          competition_level?: string | null
          core_keyword?: string | null
          cpc?: number | null
          created_at?: string
          depth?: number | null
          fetched_at?: string
          id?: string
          idea_source: string
          keyword: string
          keyword_difficulty?: number | null
          keyword_priority?: string | null
          language_code?: string
          location_code: number
          rank?: number | null
          related_keywords?: Json | null
          relevance?: number | null
          search_intent?: string | null
          search_volume?: number | null
          seed_keyword: string
          source?: string
          suggestion_type?: string | null
          trend?: Json | null
          updated_at?: string
        }
        Update: {
          client_id?: string
          competition?: number | null
          competition_level?: string | null
          core_keyword?: string | null
          cpc?: number | null
          created_at?: string
          depth?: number | null
          fetched_at?: string
          id?: string
          idea_source?: string
          keyword?: string
          keyword_difficulty?: number | null
          keyword_priority?: string | null
          language_code?: string
          location_code?: number
          rank?: number | null
          related_keywords?: Json | null
          relevance?: number | null
          search_intent?: string | null
          search_volume?: number | null
          seed_keyword?: string
          source?: string
          suggestion_type?: string | null
          trend?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_keyword_ideas_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_keyword_metrics: {
        Row: {
          client_id: string
          competition: number | null
          competition_level: string | null
          core_keyword: string | null
          cpc: number | null
          created_at: string | null
          fetched_at: string | null
          id: string
          keyword: string
          keyword_category: string | null
          keyword_cluster: string | null
          keyword_difficulty: number | null
          language_code: string | null
          location_code: number
          search_intent: string | null
          search_volume: number | null
          seo_priority_score: number | null
          source: string | null
          trend: Json | null
          updated_at: string | null
        }
        Insert: {
          client_id: string
          competition?: number | null
          competition_level?: string | null
          core_keyword?: string | null
          cpc?: number | null
          created_at?: string | null
          fetched_at?: string | null
          id?: string
          keyword: string
          keyword_category?: string | null
          keyword_cluster?: string | null
          keyword_difficulty?: number | null
          language_code?: string | null
          location_code: number
          search_intent?: string | null
          search_volume?: number | null
          seo_priority_score?: number | null
          source?: string | null
          trend?: Json | null
          updated_at?: string | null
        }
        Update: {
          client_id?: string
          competition?: number | null
          competition_level?: string | null
          core_keyword?: string | null
          cpc?: number | null
          created_at?: string | null
          fetched_at?: string | null
          id?: string
          keyword?: string
          keyword_category?: string | null
          keyword_cluster?: string | null
          keyword_difficulty?: number | null
          language_code?: string | null
          location_code?: number
          search_intent?: string | null
          search_volume?: number | null
          seo_priority_score?: number | null
          source?: string | null
          trend?: Json | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_keyword_metrics_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_keyword_opportunities: {
        Row: {
          analyzed_at: string
          catalog_match: Json | null
          client_id: string
          cluster: string | null
          cluster_id: string | null
          competition: number | null
          competition_level: string | null
          cpc: number | null
          created_at: string
          current_position: number | null
          difficulty: number | null
          funnel_stage: string | null
          gsc_clicks: number | null
          gsc_ctr: number | null
          gsc_impressions: number | null
          gsc_period_end: string | null
          gsc_period_start: string | null
          gsc_position: number | null
          gsc_status: string | null
          id: string
          intent: string | null
          intent_source: string | null
          is_cannibalized: boolean
          is_cluster_primary: boolean
          keyword: string
          keyword_id: string | null
          keyword_sources: string[]
          language_code: string
          location_code: number
          n8n_execution_id: string | null
          opportunity_type: string
          position_source: string | null
          priority: string
          priority_factors: Json
          priority_reasons: Json
          ranking_url: string | null
          ranking_urls: Json
          recommended_page_type: string | null
          search_volume: number | null
          seed_keyword: string
          trend: Json | null
          updated_at: string
        }
        Insert: {
          analyzed_at?: string
          catalog_match?: Json | null
          client_id: string
          cluster?: string | null
          cluster_id?: string | null
          competition?: number | null
          competition_level?: string | null
          cpc?: number | null
          created_at?: string
          current_position?: number | null
          difficulty?: number | null
          funnel_stage?: string | null
          gsc_clicks?: number | null
          gsc_ctr?: number | null
          gsc_impressions?: number | null
          gsc_period_end?: string | null
          gsc_period_start?: string | null
          gsc_position?: number | null
          gsc_status?: string | null
          id?: string
          intent?: string | null
          intent_source?: string | null
          is_cannibalized?: boolean
          is_cluster_primary?: boolean
          keyword: string
          keyword_id?: string | null
          keyword_sources?: string[]
          language_code: string
          location_code: number
          n8n_execution_id?: string | null
          opportunity_type: string
          position_source?: string | null
          priority: string
          priority_factors?: Json
          priority_reasons?: Json
          ranking_url?: string | null
          ranking_urls?: Json
          recommended_page_type?: string | null
          search_volume?: number | null
          seed_keyword: string
          trend?: Json | null
          updated_at?: string
        }
        Update: {
          analyzed_at?: string
          catalog_match?: Json | null
          client_id?: string
          cluster?: string | null
          cluster_id?: string | null
          competition?: number | null
          competition_level?: string | null
          cpc?: number | null
          created_at?: string
          current_position?: number | null
          difficulty?: number | null
          funnel_stage?: string | null
          gsc_clicks?: number | null
          gsc_ctr?: number | null
          gsc_impressions?: number | null
          gsc_period_end?: string | null
          gsc_period_start?: string | null
          gsc_position?: number | null
          gsc_status?: string | null
          id?: string
          intent?: string | null
          intent_source?: string | null
          is_cannibalized?: boolean
          is_cluster_primary?: boolean
          keyword?: string
          keyword_id?: string | null
          keyword_sources?: string[]
          language_code?: string
          location_code?: number
          n8n_execution_id?: string | null
          opportunity_type?: string
          position_source?: string | null
          priority?: string
          priority_factors?: Json
          priority_reasons?: Json
          ranking_url?: string | null
          ranking_urls?: Json
          recommended_page_type?: string | null
          search_volume?: number | null
          seed_keyword?: string
          trend?: Json | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_keyword_opportunities_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_keyword_opportunities_cluster_id_fkey"
            columns: ["cluster_id"]
            isOneToOne: false
            referencedRelation: "keyword_clusters"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_keyword_opportunities_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "keywords"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_opportunities: {
        Row: {
          client_id: string
          competitor_id: string | null
          confidence: number | null
          created_at: string
          description: string | null
          evidence: Json
          fingerprint: string | null
          id: string
          impact: string | null
          keyword: string | null
          opportunity_type: string
          priority: string
          product_id: string | null
          source_agent: string | null
          status: string
          title: string
          updated_at: string
          url: string | null
        }
        Insert: {
          client_id: string
          competitor_id?: string | null
          confidence?: number | null
          created_at?: string
          description?: string | null
          evidence?: Json
          fingerprint?: string | null
          id?: string
          impact?: string | null
          keyword?: string | null
          opportunity_type?: string
          priority?: string
          product_id?: string | null
          source_agent?: string | null
          status?: string
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          client_id?: string
          competitor_id?: string | null
          confidence?: number | null
          created_at?: string
          description?: string | null
          evidence?: Json
          fingerprint?: string | null
          id?: string
          impact?: string | null
          keyword?: string | null
          opportunity_type?: string
          priority?: string
          product_id?: string | null
          source_agent?: string | null
          status?: string
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_opportunities_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_manager_conversations: {
        Row: {
          client_id: string
          created_at: string
          id: string
          title: string
          updated_at: string
          user_id: string | null
        }
        Insert: {
          client_id: string
          created_at?: string
          id?: string
          title: string
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          client_id?: string
          created_at?: string
          id?: string
          title?: string
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_manager_conversations_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_manager_messages: {
        Row: {
          client_id: string
          content: string
          conversation_id: string
          created_at: string
          id: string
          role: string
          status: string
          structured_response: Json | null
        }
        Insert: {
          client_id: string
          content: string
          conversation_id: string
          created_at?: string
          id?: string
          role: string
          status?: string
          structured_response?: Json | null
        }
        Update: {
          client_id?: string
          content?: string
          conversation_id?: string
          created_at?: string
          id?: string
          role?: string
          status?: string
          structured_response?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_manager_messages_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_manager_messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "seo_manager_conversations"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_manager_notifications: {
        Row: {
          client_id: string
          created_at: string
          detected_at: string
          dismissed_at: string | null
          entity_label: string | null
          entity_type: string | null
          entity_url: string | null
          evidence: Json
          fingerprint: string | null
          id: string
          notification_type: string
          priority: string
          read_at: string | null
          related_entity_id: string | null
          severity: string | null
          source_agent: string
          status: string
          summary: string | null
          title: string
          updated_at: string
        }
        Insert: {
          client_id: string
          created_at?: string
          detected_at?: string
          dismissed_at?: string | null
          entity_label?: string | null
          entity_type?: string | null
          entity_url?: string | null
          evidence?: Json
          fingerprint?: string | null
          id?: string
          notification_type: string
          priority?: string
          read_at?: string | null
          related_entity_id?: string | null
          severity?: string | null
          source_agent: string
          status?: string
          summary?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          detected_at?: string
          dismissed_at?: string | null
          entity_label?: string | null
          entity_type?: string | null
          entity_url?: string | null
          evidence?: Json
          fingerprint?: string | null
          id?: string
          notification_type?: string
          priority?: string
          read_at?: string | null
          related_entity_id?: string | null
          severity?: string | null
          source_agent?: string
          status?: string
          summary?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_manager_notifications_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_notification_user_states: {
        Row: {
          client_id: string
          created_at: string
          dismissed_at: string | null
          id: string
          is_dismissed: boolean
          is_read: boolean
          notification_id: string
          read_at: string
          updated_at: string
          user_id: string
        }
        Insert: {
          client_id: string
          created_at?: string
          dismissed_at?: string | null
          id?: string
          is_dismissed?: boolean
          is_read?: boolean
          notification_id: string
          read_at?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          client_id?: string
          created_at?: string
          dismissed_at?: string | null
          id?: string
          is_dismissed?: boolean
          is_read?: boolean
          notification_id?: string
          read_at?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_notification_user_states_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_notification_user_states_notification_id_fkey"
            columns: ["notification_id"]
            isOneToOne: false
            referencedRelation: "seo_manager_notifications"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_manager_requests: {
        Row: {
          client_id: string | null
          completed_at: string | null
          created_at: string
          error_message: string | null
          freshness: Json
          id: string
          intent: string | null
          jobs: Json
          message: string
          recommended_action: string | null
          request_data: Json
          request_source: string
          response_data: Json
          selected_tools: Json
          session_id: string | null
          sources: Json
          started_at: string
          status: string
          task_creation_offered: boolean
          updated_at: string
          user_id: string | null
        }
        Insert: {
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          freshness?: Json
          id?: string
          intent?: string | null
          jobs?: Json
          message: string
          recommended_action?: string | null
          request_data?: Json
          request_source?: string
          response_data?: Json
          selected_tools?: Json
          session_id?: string | null
          sources?: Json
          started_at?: string
          status?: string
          task_creation_offered?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          client_id?: string | null
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          freshness?: Json
          id?: string
          intent?: string | null
          jobs?: Json
          message?: string
          recommended_action?: string | null
          request_data?: Json
          request_source?: string
          response_data?: Json
          selected_tools?: Json
          session_id?: string | null
          sources?: Json
          started_at?: string
          status?: string
          task_creation_offered?: boolean
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_manager_requests_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_manager_requests_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_paa_questions: {
        Row: {
          answer_description: string | null
          answer_domain: string | null
          answer_title: string | null
          answer_url: string | null
          client_id: string
          created_at: string
          fetched_at: string
          id: string
          keyword: string
          language_code: string
          location_code: number
          question: string
          question_order: number | null
          serp_position: number | null
          source: string
          updated_at: string
        }
        Insert: {
          answer_description?: string | null
          answer_domain?: string | null
          answer_title?: string | null
          answer_url?: string | null
          client_id: string
          created_at?: string
          fetched_at?: string
          id?: string
          keyword: string
          language_code?: string
          location_code: number
          question: string
          question_order?: number | null
          serp_position?: number | null
          source?: string
          updated_at?: string
        }
        Update: {
          answer_description?: string | null
          answer_domain?: string | null
          answer_title?: string | null
          answer_url?: string | null
          client_id?: string
          created_at?: string
          fetched_at?: string
          id?: string
          keyword?: string
          language_code?: string
          location_code?: number
          question?: string
          question_order?: number | null
          serp_position?: number | null
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_paa_questions_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_rankings: {
        Row: {
          checked_at: string
          client_domain: string
          client_id: string
          created_at: string
          current_position: number | null
          engine_task_id: string | null
          id: string
          keyword: string
          keyword_id: string | null
          language_code: string
          location_code: number
          n8n_execution_id: string | null
          organic_results_checked: number | null
          ranking_status: string
          ranking_title: string | null
          ranking_url: string | null
          serp_depth: number | null
          source: string
        }
        Insert: {
          checked_at?: string
          client_domain: string
          client_id: string
          created_at?: string
          current_position?: number | null
          engine_task_id?: string | null
          id?: string
          keyword: string
          keyword_id?: string | null
          language_code: string
          location_code: number
          n8n_execution_id?: string | null
          organic_results_checked?: number | null
          ranking_status: string
          ranking_title?: string | null
          ranking_url?: string | null
          serp_depth?: number | null
          source?: string
        }
        Update: {
          checked_at?: string
          client_domain?: string
          client_id?: string
          created_at?: string
          current_position?: number | null
          engine_task_id?: string | null
          id?: string
          keyword?: string
          keyword_id?: string | null
          language_code?: string
          location_code?: number
          n8n_execution_id?: string | null
          organic_results_checked?: number | null
          ranking_status?: string
          ranking_title?: string | null
          ranking_url?: string | null
          serp_depth?: number | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_rankings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_rankings_keyword_fk"
            columns: ["client_id", "keyword_id"]
            isOneToOne: false
            referencedRelation: "keywords"
            referencedColumns: ["client_id", "id"]
          },
        ]
      }
      seo_reports: {
        Row: {
          client_id: string
          comparison_end: string | null
          comparison_start: string | null
          competitor_changes: Json
          created_at: string
          data_quality: Json
          ga4_metrics: Json
          generated_at: string
          generated_by: string
          gsc_metrics: Json
          id: string
          keyword_opportunities: Json
          manager_summary: Json
          n8n_execution_id: string | null
          period_end: string
          period_start: string
          product_seo_issues: Json
          ranking_metrics: Json
          report_data: Json
          report_type: string
          task_metrics: Json
          updated_at: string
        }
        Insert: {
          client_id: string
          comparison_end?: string | null
          comparison_start?: string | null
          competitor_changes?: Json
          created_at?: string
          data_quality?: Json
          ga4_metrics?: Json
          generated_at?: string
          generated_by?: string
          gsc_metrics?: Json
          id?: string
          keyword_opportunities?: Json
          manager_summary?: Json
          n8n_execution_id?: string | null
          period_end: string
          period_start: string
          product_seo_issues?: Json
          ranking_metrics?: Json
          report_data?: Json
          report_type: string
          task_metrics?: Json
          updated_at?: string
        }
        Update: {
          client_id?: string
          comparison_end?: string | null
          comparison_start?: string | null
          competitor_changes?: Json
          created_at?: string
          data_quality?: Json
          ga4_metrics?: Json
          generated_at?: string
          generated_by?: string
          gsc_metrics?: Json
          id?: string
          keyword_opportunities?: Json
          manager_summary?: Json
          n8n_execution_id?: string | null
          period_end?: string
          period_start?: string
          product_seo_issues?: Json
          ranking_metrics?: Json
          report_data?: Json
          report_type?: string
          task_metrics?: Json
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_reports_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_serp_related_searches: {
        Row: {
          client_id: string
          created_at: string
          fetched_at: string
          id: string
          keyword: string
          language_code: string
          location_code: number
          related_search: string
          search_order: number | null
          serp_position: number | null
          source: string
          updated_at: string
        }
        Insert: {
          client_id: string
          created_at?: string
          fetched_at?: string
          id?: string
          keyword: string
          language_code?: string
          location_code: number
          related_search: string
          search_order?: number | null
          serp_position?: number | null
          source?: string
          updated_at?: string
        }
        Update: {
          client_id?: string
          created_at?: string
          fetched_at?: string
          id?: string
          keyword?: string
          language_code?: string
          location_code?: number
          related_search?: string
          search_order?: number | null
          serp_position?: number | null
          source?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_serp_related_searches_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_serp_results: {
        Row: {
          client_id: string
          created_at: string | null
          description: string | null
          domain: string | null
          fetched_at: string | null
          id: string
          keyword: string
          keyword_id: string | null
          language_code: string | null
          location_code: number
          position: number | null
          result_type: string | null
          serp_feature: Json | null
          source: string | null
          title: string | null
          updated_at: string | null
          url: string | null
        }
        Insert: {
          client_id: string
          created_at?: string | null
          description?: string | null
          domain?: string | null
          fetched_at?: string | null
          id?: string
          keyword: string
          keyword_id?: string | null
          language_code?: string | null
          location_code: number
          position?: number | null
          result_type?: string | null
          serp_feature?: Json | null
          source?: string | null
          title?: string | null
          updated_at?: string | null
          url?: string | null
        }
        Update: {
          client_id?: string
          created_at?: string | null
          description?: string | null
          domain?: string | null
          fetched_at?: string | null
          id?: string
          keyword?: string
          keyword_id?: string | null
          language_code?: string | null
          location_code?: number
          position?: number | null
          result_type?: string | null
          serp_feature?: Json | null
          source?: string | null
          title?: string | null
          updated_at?: string | null
          url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_serp_results_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_serp_results_keyword_id_fkey"
            columns: ["keyword_id"]
            isOneToOne: false
            referencedRelation: "seo_keyword_metrics"
            referencedColumns: ["id"]
          },
        ]
      }
      seo_task_history: {
        Row: {
          actor_type: string
          actor_user_id: string | null
          client_id: string
          created_at: string
          event_type: string
          from_status: string | null
          id: string
          new_value: Json
          note: string | null
          old_value: Json
          source: string
          task_id: string
          to_status: string | null
        }
        Insert: {
          actor_type?: string
          actor_user_id?: string | null
          client_id: string
          created_at?: string
          event_type: string
          from_status?: string | null
          id?: string
          new_value?: Json
          note?: string | null
          old_value?: Json
          source?: string
          task_id: string
          to_status?: string | null
        }
        Update: {
          actor_type?: string
          actor_user_id?: string | null
          client_id?: string
          created_at?: string
          event_type?: string
          from_status?: string | null
          id?: string
          new_value?: Json
          note?: string | null
          old_value?: Json
          source?: string
          task_id?: string
          to_status?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "seo_task_history_actor_user_id_fkey"
            columns: ["actor_user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_task_history_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_task_history_task_fk"
            columns: ["client_id", "task_id"]
            isOneToOne: false
            referencedRelation: "seo_tasks"
            referencedColumns: ["client_id", "id"]
          },
        ]
      }
      seo_tasks: {
        Row: {
          agent_attempt_count: number
          agent_result: Json
          agent_run_id: string | null
          assigned_agent: string | null
          assigned_by: string | null
          assigned_to: string | null
          assignment_reason: string | null
          assignment_type: string
          awaiting_approval_at: string | null
          cancelled_at: string | null
          client_id: string
          completed_at: string | null
          completion_notes: string | null
          confidence: number | null
          created_at: string
          created_by_agent: string | null
          description: string | null
          due_date: string | null
          entity_key: string | null
          entity_label: string | null
          escalated_at: string | null
          escalation_reason: string | null
          evidence: Json
          finding_id: string | null
          id: string
          last_agent_attempt_at: string | null
          last_agent_error: string | null
          max_agent_attempts: number
          metadata: Json
          priority: string
          priority_score: number | null
          requires_approval: boolean
          result_data: Json | null
          source_agent: string | null
          source_finding_type: string | null
          source_opportunity_type: string | null
          started_at: string | null
          status: string
          task_type: string
          title: string
          updated_at: string
        }
        Insert: {
          agent_attempt_count?: number
          agent_result?: Json
          agent_run_id?: string | null
          assigned_agent?: string | null
          assigned_by?: string | null
          assigned_to?: string | null
          assignment_reason?: string | null
          assignment_type?: string
          awaiting_approval_at?: string | null
          cancelled_at?: string | null
          client_id: string
          completed_at?: string | null
          completion_notes?: string | null
          confidence?: number | null
          created_at?: string
          created_by_agent?: string | null
          description?: string | null
          due_date?: string | null
          entity_key?: string | null
          entity_label?: string | null
          escalated_at?: string | null
          escalation_reason?: string | null
          evidence?: Json
          finding_id?: string | null
          id?: string
          last_agent_attempt_at?: string | null
          last_agent_error?: string | null
          max_agent_attempts?: number
          metadata?: Json
          priority?: string
          priority_score?: number | null
          requires_approval?: boolean
          result_data?: Json | null
          source_agent?: string | null
          source_finding_type?: string | null
          source_opportunity_type?: string | null
          started_at?: string | null
          status?: string
          task_type?: string
          title: string
          updated_at?: string
        }
        Update: {
          agent_attempt_count?: number
          agent_result?: Json
          agent_run_id?: string | null
          assigned_agent?: string | null
          assigned_by?: string | null
          assigned_to?: string | null
          assignment_reason?: string | null
          assignment_type?: string
          awaiting_approval_at?: string | null
          cancelled_at?: string | null
          client_id?: string
          completed_at?: string | null
          completion_notes?: string | null
          confidence?: number | null
          created_at?: string
          created_by_agent?: string | null
          description?: string | null
          due_date?: string | null
          entity_key?: string | null
          entity_label?: string | null
          escalated_at?: string | null
          escalation_reason?: string | null
          evidence?: Json
          finding_id?: string | null
          id?: string
          last_agent_attempt_at?: string | null
          last_agent_error?: string | null
          max_agent_attempts?: number
          metadata?: Json
          priority?: string
          priority_score?: number | null
          requires_approval?: boolean
          result_data?: Json | null
          source_agent?: string | null
          source_finding_type?: string | null
          source_opportunity_type?: string | null
          started_at?: string | null
          status?: string
          task_type?: string
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "seo_tasks_agent_run_id_fkey"
            columns: ["agent_run_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_tasks_assigned_by_fkey"
            columns: ["assigned_by"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_tasks_assigned_to_fkey"
            columns: ["assigned_to"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_tasks_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "seo_tasks_finding_fk"
            columns: ["client_id", "finding_id"]
            isOneToOne: false
            referencedRelation: "seo_findings"
            referencedColumns: ["client_id", "id"]
          },
        ]
      }
      sync_runs: {
        Row: {
          agent_run_id: string | null
          client_id: string
          completed_at: string | null
          created_at: string
          error_message: string | null
          id: string
          metadata: Json | null
          n8n_execution_id: string | null
          records_created: number | null
          records_failed: number | null
          records_processed: number | null
          records_updated: number | null
          source: string
          started_at: string
          status: string
          sync_type: string
          updated_at: string
        }
        Insert: {
          agent_run_id?: string | null
          client_id: string
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          n8n_execution_id?: string | null
          records_created?: number | null
          records_failed?: number | null
          records_processed?: number | null
          records_updated?: number | null
          source: string
          started_at?: string
          status?: string
          sync_type: string
          updated_at?: string
        }
        Update: {
          agent_run_id?: string | null
          client_id?: string
          completed_at?: string | null
          created_at?: string
          error_message?: string | null
          id?: string
          metadata?: Json | null
          n8n_execution_id?: string | null
          records_created?: number | null
          records_failed?: number | null
          records_processed?: number | null
          records_updated?: number | null
          source?: string
          started_at?: string
          status?: string
          sync_type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "sync_runs_agent_run_id_fkey"
            columns: ["agent_run_id"]
            isOneToOne: false
            referencedRelation: "agent_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "sync_runs_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
      workflow_errors: {
        Row: {
          client_id: string | null
          error_message: string
          error_payload: Json
          error_type: string | null
          id: string
          n8n_execution_id: string | null
          node_name: string | null
          occurred_at: string
          resolved: boolean
          resolved_at: string | null
          retry_count: number
          workflow_name: string
        }
        Insert: {
          client_id?: string | null
          error_message: string
          error_payload?: Json
          error_type?: string | null
          id?: string
          n8n_execution_id?: string | null
          node_name?: string | null
          occurred_at?: string
          resolved?: boolean
          resolved_at?: string | null
          retry_count?: number
          workflow_name: string
        }
        Update: {
          client_id?: string | null
          error_message?: string
          error_payload?: Json
          error_type?: string | null
          id?: string
          n8n_execution_id?: string | null
          node_name?: string | null
          occurred_at?: string
          resolved?: boolean
          resolved_at?: string | null
          retry_count?: number
          workflow_name?: string
        }
        Relationships: [
          {
            foreignKeyName: "workflow_errors_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "clients"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      has_client_access: {
        Args: { target_client_id: string }
        Returns: boolean
      }
      is_platform_admin: { Args: never; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
