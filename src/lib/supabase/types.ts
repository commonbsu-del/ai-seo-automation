export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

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

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string;
          email: string;
          display_name: string | null;
          avatar_url: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          email: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          display_name?: string | null;
          avatar_url?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      clients: {
        Row: {
          id: string;
          name: string;
          slug: string;
          domain: string | null;
          website_url: string | null;
          industry: string | null;
          status: ClientStatus;
          country: string | null;
          timezone: string | null;
          primary_market: string | null;
          primary_location: string | null;
          language: string | null;
          business_type: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          slug: string;
          domain?: string | null;
          website_url?: string | null;
          industry?: string | null;
          status?: ClientStatus;
          country?: string | null;
          timezone?: string | null;
          primary_market?: string | null;
          primary_location?: string | null;
          language?: string | null;
          business_type?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          slug?: string;
          domain?: string | null;
          website_url?: string | null;
          industry?: string | null;
          status?: ClientStatus;
          country?: string | null;
          timezone?: string | null;
          primary_market?: string | null;
          primary_location?: string | null;
          language?: string | null;
          business_type?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      user_client_access: {
        Row: {
          user_id: string;
          client_id: string;
          role: ClientRole;
          created_at: string;
          created_by: string | null;
        };
        Insert: {
          user_id: string;
          client_id: string;
          role: ClientRole;
          created_at?: string;
          created_by?: string | null;
        };
        Update: {
          user_id?: string;
          client_id?: string;
          role?: ClientRole;
          created_at?: string;
          created_by?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "user_client_access_client_id_fkey";
            columns: ["client_id"];
            isOneToOne: false;
            referencedRelation: "clients";
            referencedColumns: ["id"];
          }
        ];
      };
      client_invitations: {
        Row: {
          id: string;
          client_id: string;
          email: string;
          role: ClientRole;
          status: InvitationStatus;
          invited_by: string | null;
          created_at: string;
          expires_at: string | null;
          accepted_at: string | null;
        };
        Insert: {
          id?: string;
          client_id: string;
          email: string;
          role: ClientRole;
          status?: InvitationStatus;
          invited_by?: string | null;
          created_at?: string;
          expires_at?: string | null;
          accepted_at?: string | null;
        };
        Update: {
          id?: string;
          client_id?: string;
          email?: string;
          role?: ClientRole;
          status?: InvitationStatus;
          invited_by?: string | null;
          created_at?: string;
          expires_at?: string | null;
          accepted_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: {
      client_role: ClientRole;
      client_status: ClientStatus;
      invitation_status: InvitationStatus;
    };
    CompositeTypes: Record<string, never>;
  };
}
