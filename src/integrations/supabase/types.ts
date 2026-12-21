export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      ai_credit_costs: {
        Row: {
          credits: number
          operation: string
        }
        ComputedFields: never
        Insert: {
          credits: number
          operation: string
        }
        Update: {
          credits?: number
          operation?: string
        }
        Relationships: []
      }
      ai_project_usage: {
        Row: {
          created_at: string
          period_start: string
          project_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          period_start: string
          project_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          period_start?: string
          project_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_project_usage_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      billing_invoices: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          id: string
          provider_invoice_id: string
          receipt_url: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          id?: string
          provider_invoice_id: string
          receipt_url?: string | null
          status: string
          user_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          id?: string
          provider_invoice_id?: string
          receipt_url?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "billing_invoices_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      book_reviews: {
        Row: {
          comment: string
          created_at: string
          id: string
          listing_id: string
          rating: number
          reviewer_name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          comment?: string
          created_at?: string
          id?: string
          listing_id: string
          rating: number
          reviewer_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          comment?: string
          created_at?: string
          id?: string
          listing_id?: string
          rating?: number
          reviewer_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "book_reviews_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      cart_items: {
        Row: {
          added_at: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          added_at?: string
          listing_id: string
          user_id: string
        }
        Update: {
          added_at?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "cart_items_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_transactions: {
        Row: {
          amount: number
          balance_after: number
          created_at: string
          id: string
          operation: string
          project_id: string | null
          request_id: string | null
          state: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          balance_after: number
          created_at?: string
          id?: string
          operation: string
          project_id?: string | null
          request_id?: string | null
          state?: string
          user_id: string
        }
        Update: {
          amount?: number
          balance_after?: number
          created_at?: string
          id?: string
          operation?: string
          project_id?: string | null
          request_id?: string | null
          state?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "credit_transactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      favourites: {
        Row: {
          created_at: string
          listing_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          listing_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          listing_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "favourites_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
        ]
      }
      library_entries: {
        Row: {
          acquired_at: string
          id: string
          listing_id: string
          order_item_id: string | null
          receipt_url: string | null
          revoked_at: string | null
          source: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          acquired_at?: string
          id?: string
          listing_id: string
          order_item_id?: string | null
          receipt_url?: string | null
          revoked_at?: string | null
          source?: string
          user_id: string
        }
        Update: {
          acquired_at?: string
          id?: string
          listing_id?: string
          order_item_id?: string | null
          receipt_url?: string | null
          revoked_at?: string | null
          source?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "library_entries_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "library_entries_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "marketplace_order_items"
            referencedColumns: ["id"]
          },
        ]
      }
      marketplace_book_assets: {
        Row: {
          created_at: string
          file_name: string
          file_path: string | null
          listing_id: string
          manuscript_markdown: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          file_name?: string
          file_path?: string | null
          listing_id: string
          manuscript_markdown?: string
          vendor_id: string
        }
        Update: {
          created_at?: string
          file_name?: string
          file_path?: string | null
          listing_id?: string
          manuscript_markdown?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_book_assets_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: true
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_book_assets_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      marketplace_categories: {
        Row: {
          active: boolean
          created_at: string
          name: string
          slug: string
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          name: string
          slug: string
          sort_order?: number
        }
        Update: {
          active?: boolean
          created_at?: string
          name?: string
          slug?: string
          sort_order?: number
        }
        Relationships: []
      }
      marketplace_finance_config: {
        Row: {
          id: boolean
          withdrawals_enabled: boolean
        }
        ComputedFields: never
        Insert: {
          id?: boolean
          withdrawals_enabled?: boolean
        }
        Update: {
          id?: boolean
          withdrawals_enabled?: boolean
        }
        Relationships: []
      }
      marketplace_listings: {
        Row: {
          author: string
          category_slug: string
          cover_hue: number
          cover_url: string | null
          created_at: string
          currency: string
          description: string
          id: string
          owner_id: string | null
          pages: number
          preview_markdown: string
          price_cents: number
          published_at: string | null
          rating_avg: number | null
          rating_count: number
          rating_sum: number
          sales_count: number
          slug: string
          status: string
          subtitle: string
          title: string
          updated_at: string
          vendor_username: string
        }
        ComputedFields: never
        Insert: {
          author: string
          category_slug: string
          cover_hue?: number
          cover_url?: string | null
          created_at?: string
          currency?: string
          description?: string
          id?: string
          owner_id?: string | null
          pages?: number
          preview_markdown?: string
          price_cents?: number
          published_at?: string | null
          rating_avg?: never
          rating_count?: number
          rating_sum?: number
          sales_count?: number
          slug: string
          status?: string
          subtitle?: string
          title: string
          updated_at?: string
          vendor_username: string
        }
        Update: {
          author?: string
          category_slug?: string
          cover_hue?: number
          cover_url?: string | null
          created_at?: string
          currency?: string
          description?: string
          id?: string
          owner_id?: string | null
          pages?: number
          preview_markdown?: string
          price_cents?: number
          published_at?: string | null
          rating_avg?: never
          rating_count?: number
          rating_sum?: number
          sales_count?: number
          slug?: string
          status?: string
          subtitle?: string
          title?: string
          updated_at?: string
          vendor_username?: string
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_listings_category_slug_fkey"
            columns: ["category_slug"]
            isOneToOne: false
            referencedRelation: "marketplace_categories"
            referencedColumns: ["slug"]
          },
        ]
      }
      marketplace_order_items: {
        Row: {
          buyer_id: string
          commission_bps: number
          commission_cents: number | null
          created_at: string
          id: string
          listing_id: string
          order_id: string
          price_cents: number
          title: string
          vendor_cents: number | null
          vendor_id: string | null
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          commission_bps?: number
          commission_cents?: never
          created_at?: string
          id?: string
          listing_id: string
          order_id: string
          price_cents: number
          title: string
          vendor_cents?: never
          vendor_id?: string | null
        }
        Update: {
          buyer_id?: string
          commission_bps?: number
          commission_cents?: never
          created_at?: string
          id?: string
          listing_id?: string
          order_id?: string
          price_cents?: number
          title?: string
          vendor_cents?: never
          vendor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_order_items_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_order_items_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "marketplace_orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "marketplace_order_items_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      marketplace_orders: {
        Row: {
          buyer_id: string
          created_at: string
          currency: string
          id: string
          payment_environment: string | null
          provider: string | null
          provider_transaction_id: string | null
          receipt_url: string | null
          status: string
          subtotal_cents: number
          tax_cents: number
          total_cents: number
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          buyer_id: string
          created_at?: string
          currency?: string
          id?: string
          payment_environment?: string | null
          provider?: string | null
          provider_transaction_id?: string | null
          receipt_url?: string | null
          status?: string
          subtotal_cents: number
          tax_cents?: number
          total_cents: number
          verified_at?: string | null
        }
        Update: {
          buyer_id?: string
          created_at?: string
          currency?: string
          id?: string
          payment_environment?: string | null
          provider?: string | null
          provider_transaction_id?: string | null
          receipt_url?: string | null
          status?: string
          subtotal_cents?: number
          tax_cents?: number
          total_cents?: number
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "marketplace_orders_buyer_id_fkey"
            columns: ["buyer_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          display_name: string
          goal: string
          id: string
          interests: string[]
          onboarded: boolean
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name?: string
          goal?: string
          id: string
          interests?: string[]
          onboarded?: boolean
          updated_at?: string
        }
        Update: {
          created_at?: string
          display_name?: string
          goal?: string
          id?: string
          interests?: string[]
          onboarded?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      studio_ai_drafts: {
        Row: {
          approved: boolean
          brief: NonNullable<Json>
          created_at: string
          error_message: string
          id: string
          operation: string
          outline: NonNullable<Json>
          project_id: string
          request_id: string | null
          results: NonNullable<Json>
          state: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          approved?: boolean
          brief?: NonNullable<Json>
          created_at?: string
          error_message?: string
          id?: string
          operation?: string
          outline?: NonNullable<Json>
          project_id: string
          request_id?: string | null
          results?: NonNullable<Json>
          state?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          approved?: boolean
          brief?: NonNullable<Json>
          created_at?: string
          error_message?: string
          id?: string
          operation?: string
          outline?: NonNullable<Json>
          project_id?: string
          request_id?: string | null
          results?: NonNullable<Json>
          state?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "studio_ai_drafts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      studio_chapter_outputs: {
        Row: {
          chapter_id: string
          draft_id: string
          output: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          chapter_id: string
          draft_id: string
          output: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          chapter_id?: string
          draft_id?: string
          output?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "studio_chapter_outputs_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: false
            referencedRelation: "studio_ai_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "studio_chapter_outputs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      studio_edit_outputs: {
        Row: {
          draft_id: string
          output: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          draft_id: string
          output: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          draft_id?: string
          output?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "studio_edit_outputs_draft_id_fkey"
            columns: ["draft_id"]
            isOneToOne: true
            referencedRelation: "studio_ai_drafts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "studio_edit_outputs_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      subscription_plans: {
        Row: {
          export_rights: string
          full_exports: boolean
          monthly_credits: number
          monthly_price_cents: number
          monthly_projects: number
          plan: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          export_rights?: string
          full_exports?: boolean
          monthly_credits: number
          monthly_price_cents: number
          monthly_projects: number
          plan: string
          updated_at?: string
        }
        Update: {
          export_rights?: string
          full_exports?: boolean
          monthly_credits?: number
          monthly_price_cents?: number
          monthly_projects?: number
          plan?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_credits: {
        Row: {
          allowance: number
          balance: number
          period_end: string
          period_start: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allowance?: number
          balance?: number
          period_end: string
          period_start: string
          updated_at?: string
          user_id: string
        }
        Update: {
          allowance?: number
          balance?: number
          period_end?: string
          period_start?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "user_credits_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      user_subscriptions: {
        Row: {
          cancel_at_period_end: boolean
          payment_environment: string | null
          period_end: string | null
          period_start: string | null
          plan: string
          provider: string | null
          provider_subscription_id: string | null
          status: string
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          cancel_at_period_end?: boolean
          payment_environment?: string | null
          period_end?: string | null
          period_start?: string | null
          plan?: string
          provider?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string
          user_id: string
          verified_at?: string | null
        }
        Update: {
          cancel_at_period_end?: boolean
          payment_environment?: string | null
          period_end?: string | null
          period_start?: string | null
          plan?: string
          provider?: string | null
          provider_subscription_id?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_subscriptions_plan_fkey"
            columns: ["plan"]
            isOneToOne: false
            referencedRelation: "subscription_plans"
            referencedColumns: ["plan"]
          },
          {
            foreignKeyName: "user_subscriptions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_financial_entries: {
        Row: {
          available_at: string
          commission_cents: number
          created_at: string
          currency: string
          gross_cents: number
          id: string
          kind: string
          order_item_id: string | null
          reverses_id: string | null
          vendor_cents: number
          vendor_id: string
          withdrawal_id: string | null
        }
        ComputedFields: never
        Insert: {
          available_at?: string
          commission_cents: number
          created_at?: string
          currency: string
          gross_cents: number
          id?: string
          kind: string
          order_item_id?: string | null
          reverses_id?: string | null
          vendor_cents: number
          vendor_id: string
          withdrawal_id?: string | null
        }
        Update: {
          available_at?: string
          commission_cents?: number
          created_at?: string
          currency?: string
          gross_cents?: number
          id?: string
          kind?: string
          order_item_id?: string | null
          reverses_id?: string | null
          vendor_cents?: number
          vendor_id?: string
          withdrawal_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vendor_financial_entries_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "marketplace_order_items"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_financial_entries_reverses_id_fkey"
            columns: ["reverses_id"]
            isOneToOne: true
            referencedRelation: "vendor_financial_entries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_financial_entries_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["user_id"]
          },
          {
            foreignKeyName: "vendor_financial_entries_withdrawal_id_fkey"
            columns: ["withdrawal_id"]
            isOneToOne: false
            referencedRelation: "vendor_withdrawals"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_profiles: {
        Row: {
          banner_hue: number
          banner_image: string | null
          bio: string
          created_at: string
          instagram: string
          logo_image: string | null
          store_name: string
          updated_at: string
          user_id: string
          username: string
          website: string
          x_handle: string
        }
        ComputedFields: never
        Insert: {
          banner_hue?: number
          banner_image?: string | null
          bio?: string
          created_at?: string
          instagram?: string
          logo_image?: string | null
          store_name: string
          updated_at?: string
          user_id: string
          username: string
          website?: string
          x_handle?: string
        }
        Update: {
          banner_hue?: number
          banner_image?: string | null
          bio?: string
          created_at?: string
          instagram?: string
          logo_image?: string | null
          store_name?: string
          updated_at?: string
          user_id?: string
          username?: string
          website?: string
          x_handle?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      vendor_review_history: {
        Row: {
          created_at: string
          decision: string
          id: string
          notes: string
          submission_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          decision: string
          id?: string
          notes?: string
          submission_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          decision?: string
          id?: string
          notes?: string
          submission_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_review_history_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "vendor_submissions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_review_history_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      vendor_submissions: {
        Row: {
          author_name: string
          category_slug: string
          cover_image: string | null
          description: string
          file_name: string
          file_path: string | null
          id: string
          listing_id: string | null
          manuscript_markdown: string
          preview_markdown: string
          price_cents: number
          reviewed_at: string | null
          reviewer_notes: string
          rights_confirmed: boolean
          source_project_id: string
          status: string
          submitted_at: string
          subtitle: string
          title: string
          updated_at: string
          user_id: string
          word_count: number
        }
        ComputedFields: never
        Insert: {
          author_name: string
          category_slug: string
          cover_image?: string | null
          description: string
          file_name?: string
          file_path?: string | null
          id?: string
          listing_id?: string | null
          manuscript_markdown?: string
          preview_markdown?: string
          price_cents?: number
          reviewed_at?: string | null
          reviewer_notes?: string
          rights_confirmed?: boolean
          source_project_id?: string
          status?: string
          submitted_at?: string
          subtitle?: string
          title: string
          updated_at?: string
          user_id: string
          word_count?: number
        }
        Update: {
          author_name?: string
          category_slug?: string
          cover_image?: string | null
          description?: string
          file_name?: string
          file_path?: string | null
          id?: string
          listing_id?: string | null
          manuscript_markdown?: string
          preview_markdown?: string
          price_cents?: number
          reviewed_at?: string | null
          reviewer_notes?: string
          rights_confirmed?: boolean
          source_project_id?: string
          status?: string
          submitted_at?: string
          subtitle?: string
          title?: string
          updated_at?: string
          user_id?: string
          word_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "vendor_submissions_category_slug_fkey"
            columns: ["category_slug"]
            isOneToOne: false
            referencedRelation: "marketplace_categories"
            referencedColumns: ["slug"]
          },
          {
            foreignKeyName: "vendor_submissions_listing_id_fkey"
            columns: ["listing_id"]
            isOneToOne: false
            referencedRelation: "marketplace_listings"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vendor_submissions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
      vendor_withdrawals: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          id: string
          note: string
          provider_reference: string | null
          request_key: string
          status: string
          updated_at: string
          vendor_id: string
        }
        ComputedFields: never
        Insert: {
          amount_cents: number
          created_at?: string
          currency: string
          id?: string
          note?: string
          provider_reference?: string | null
          request_key: string
          status?: string
          updated_at?: string
          vendor_id: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          id?: string
          note?: string
          provider_reference?: string | null
          request_key?: string
          status?: string
          updated_at?: string
          vendor_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "vendor_withdrawals_vendor_id_fkey"
            columns: ["vendor_id"]
            isOneToOne: false
            referencedRelation: "vendor_profiles"
            referencedColumns: ["user_id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_read_marketplace_book: {
        Args: { _listing_id: string }
        Returns: boolean
      }
      decide_vendor_submission: {
        Args: { _decision: string; _notes: string; _submission_id: string }
        Returns: string
      }
      ensure_billing_account: { Args: { _user_id: string }; Returns: Json }
      has_full_studio_access: {
        Args: Record<PropertyKey, never>
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      refund_ai_reservation: {
        Args: { _request_id: string; _user_id: string }
        Returns: undefined
      }
      request_vendor_withdrawal: {
        Args: { _amount_cents: number; _currency: string; _request_key: string }
        Returns: string
      }
      reserve_ai_credits: {
        Args: {
          _operation: string
          _project_id: string
          _request_id: string
          _user_id: string
        }
        Returns: number
      }
      restrict_studio_results: {
        Args: { _outline: Json; _results: Json }
        Returns: Json
      }
      save_private_ai_chapter: {
        Args: {
          _chapter_id: string
          _draft_id: string
          _output: Json
          _request_id: string
          _user_id: string
        }
        Returns: undefined
      }
      save_private_ai_edit: {
        Args: {
          _draft_id: string
          _output: Json
          _request_id: string
          _user_id: string
        }
        Returns: undefined
      }
      set_vendor_listing_visibility: {
        Args: { _listing_id: string; _visible: boolean }
        Returns: undefined
      }
      studio_preview_output: {
        Args: { _ordinal: number; _output: Json; _title: string }
        Returns: Json
      }
      vendor_dashboard_counts: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      vendor_finance_summary: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
    }
    Enums: {
      app_role: "reader" | "author" | "publisher"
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
    Enums: {
      app_role: ["reader", "author", "publisher"],
    },
  },
} as const
