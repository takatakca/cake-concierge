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
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      auth_events: {
        Row: {
          created_at: string
          event_type: string
          id: string
          identifier: string | null
          ip_address: string | null
          metadata: Json | null
          success: boolean
          user_agent: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string
          event_type: string
          id?: string
          identifier?: string | null
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          id?: string
          identifier?: string | null
          ip_address?: string | null
          metadata?: Json | null
          success?: boolean
          user_agent?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      bakeries: {
        Row: {
          active: boolean
          area: string | null
          blurb: string | null
          cover_url: string | null
          created_at: string
          id: string
          name: string
          owner_id: string | null
          pickup_address: string | null
          pickup_lat: number | null
          pickup_lng: number | null
          prep_minutes: number
          rating: number | null
          same_day: boolean
          slug: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          area?: string | null
          blurb?: string | null
          cover_url?: string | null
          created_at?: string
          id?: string
          name: string
          owner_id?: string | null
          pickup_address?: string | null
          pickup_lat?: number | null
          pickup_lng?: number | null
          prep_minutes?: number
          rating?: number | null
          same_day?: boolean
          slug: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          area?: string | null
          blurb?: string | null
          cover_url?: string | null
          created_at?: string
          id?: string
          name?: string
          owner_id?: string | null
          pickup_address?: string | null
          pickup_lat?: number | null
          pickup_lng?: number | null
          prep_minutes?: number
          rating?: number | null
          same_day?: boolean
          slug?: string
          updated_at?: string
        }
        Relationships: []
      }
      bakery_staff: {
        Row: {
          bakery_id: string
          created_at: string
          id: string
          staff_role: string
          updated_at: string
          user_id: string
        }
        Insert: {
          bakery_id: string
          created_at?: string
          id?: string
          staff_role?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bakery_id?: string
          created_at?: string
          id?: string
          staff_role?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      deliveries: {
        Row: {
          courier_instructions: string | null
          courier_name: string | null
          courier_phone: string | null
          created_at: string
          eta: string | null
          failure_reason: string | null
          fee_cents: number | null
          id: string
          is_test: boolean
          order_id: string
          provider: string
          quote_id: string | null
          raw: Json | null
          status: string | null
          tracking_url: string | null
          uber_delivery_id: string | null
          uber_quote_id: string | null
          updated_at: string
        }
        Insert: {
          courier_instructions?: string | null
          courier_name?: string | null
          courier_phone?: string | null
          created_at?: string
          eta?: string | null
          failure_reason?: string | null
          fee_cents?: number | null
          id?: string
          is_test?: boolean
          order_id: string
          provider?: string
          quote_id?: string | null
          raw?: Json | null
          status?: string | null
          tracking_url?: string | null
          uber_delivery_id?: string | null
          uber_quote_id?: string | null
          updated_at?: string
        }
        Update: {
          courier_instructions?: string | null
          courier_name?: string | null
          courier_phone?: string | null
          created_at?: string
          eta?: string | null
          failure_reason?: string | null
          fee_cents?: number | null
          id?: string
          is_test?: boolean
          order_id?: string
          provider?: string
          quote_id?: string | null
          raw?: Json | null
          status?: string | null
          tracking_url?: string | null
          uber_delivery_id?: string | null
          uber_quote_id?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "deliveries_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: true
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "deliveries_quote_id_fkey"
            columns: ["quote_id"]
            isOneToOne: false
            referencedRelation: "delivery_quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      delivery_addresses: {
        Row: {
          city: string
          country: string
          created_at: string
          id: string
          is_default: boolean
          label: string | null
          lat: number | null
          lng: number | null
          notes: string | null
          phone: string
          postal_code: string
          province: string
          street: string
          unit: string | null
          updated_at: string
          user_id: string
        }
        Insert: {
          city: string
          country?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          lat?: number | null
          lng?: number | null
          notes?: string | null
          phone: string
          postal_code: string
          province: string
          street: string
          unit?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          city?: string
          country?: string
          created_at?: string
          id?: string
          is_default?: boolean
          label?: string | null
          lat?: number | null
          lng?: number | null
          notes?: string | null
          phone?: string
          postal_code?: string
          province?: string
          street?: string
          unit?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      delivery_events: {
        Row: {
          created_at: string
          delivery_id: string | null
          event_type: string
          id: string
          order_id: string
          payload: Json | null
          status: string | null
        }
        Insert: {
          created_at?: string
          delivery_id?: string | null
          event_type: string
          id?: string
          order_id: string
          payload?: Json | null
          status?: string | null
        }
        Update: {
          created_at?: string
          delivery_id?: string | null
          event_type?: string
          id?: string
          order_id?: string
          payload?: Json | null
          status?: string | null
        }
        Relationships: []
      }
      delivery_quotes: {
        Row: {
          bakery_id: string | null
          created_at: string
          currency: string
          dropoff_address: string
          dropoff_eta: string | null
          expires_at: string
          fee_cents: number
          id: string
          is_test: boolean
          order_id: string | null
          order_value_cents: number
          pickup_address: string
          pickup_eta: string | null
          provider: string
          provider_quote_id: string | null
          raw: Json | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          bakery_id?: string | null
          created_at?: string
          currency?: string
          dropoff_address: string
          dropoff_eta?: string | null
          expires_at?: string
          fee_cents?: number
          id?: string
          is_test?: boolean
          order_id?: string | null
          order_value_cents?: number
          pickup_address: string
          pickup_eta?: string | null
          provider?: string
          provider_quote_id?: string | null
          raw?: Json | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          bakery_id?: string | null
          created_at?: string
          currency?: string
          dropoff_address?: string
          dropoff_eta?: string | null
          expires_at?: string
          fee_cents?: number
          id?: string
          is_test?: boolean
          order_id?: string | null
          order_value_cents?: number
          pickup_address?: string
          pickup_eta?: string | null
          provider?: string
          provider_quote_id?: string | null
          raw?: Json | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "delivery_quotes_bakery_id_fkey"
            columns: ["bakery_id"]
            isOneToOne: false
            referencedRelation: "bakeries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "delivery_quotes_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      disputes: {
        Row: {
          amount_cents: number
          created_at: string
          evidence_due_by: string | null
          id: string
          order_id: string | null
          payment_id: string | null
          raw: Json | null
          reason: string | null
          status: string
          stripe_dispute_id: string | null
          updated_at: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          evidence_due_by?: string | null
          id?: string
          order_id?: string | null
          payment_id?: string | null
          raw?: Json | null
          reason?: string | null
          status: string
          stripe_dispute_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          evidence_due_by?: string | null
          id?: string
          order_id?: string | null
          payment_id?: string | null
          raw?: Json | null
          reason?: string | null
          status?: string
          stripe_dispute_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      knowledge_entries: {
        Row: {
          category: string
          content: string
          created_at: string
          created_by: string | null
          id: string
          keywords: string[]
          locale: string
          published_at: string | null
          short_answer: string | null
          slug: string
          status: string
          title: string
          updated_at: string
        }
        Insert: {
          category?: string
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          keywords?: string[]
          locale?: string
          published_at?: string | null
          short_answer?: string | null
          slug: string
          status?: string
          title: string
          updated_at?: string
        }
        Update: {
          category?: string
          content?: string
          created_at?: string
          created_by?: string | null
          id?: string
          keywords?: string[]
          locale?: string
          published_at?: string | null
          short_answer?: string | null
          slug?: string
          status?: string
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          body: string | null
          created_at: string
          id: string
          link: string | null
          order_id: string | null
          read_at: string | null
          title: string
          type: string
          updated_at: string
          user_id: string
        }
        Insert: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          order_id?: string | null
          read_at?: string | null
          title: string
          type: string
          updated_at?: string
          user_id: string
        }
        Update: {
          body?: string | null
          created_at?: string
          id?: string
          link?: string | null
          order_id?: string | null
          read_at?: string | null
          title?: string
          type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_events: {
        Row: {
          actor_id: string | null
          actor_role: string | null
          created_at: string
          event_type: string
          from_status: string | null
          id: string
          metadata: Json | null
          order_id: string
          to_status: string | null
        }
        Insert: {
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          event_type: string
          from_status?: string | null
          id?: string
          metadata?: Json | null
          order_id: string
          to_status?: string | null
        }
        Update: {
          actor_id?: string | null
          actor_role?: string | null
          created_at?: string
          event_type?: string
          from_status?: string | null
          id?: string
          metadata?: Json | null
          order_id?: string
          to_status?: string | null
        }
        Relationships: []
      }
      order_item_modifiers: {
        Row: {
          created_at: string
          id: string
          label_snapshot: string
          modifier_id: string
          order_item_id: string
          quantity: number
          unit_price_cents: number
        }
        Insert: {
          created_at?: string
          id?: string
          label_snapshot: string
          modifier_id: string
          order_item_id: string
          quantity?: number
          unit_price_cents: number
        }
        Update: {
          created_at?: string
          id?: string
          label_snapshot?: string
          modifier_id?: string
          order_item_id?: string
          quantity?: number
          unit_price_cents?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_item_modifiers_order_item_id_fkey"
            columns: ["order_item_id"]
            isOneToOne: false
            referencedRelation: "order_items"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          created_at: string
          id: string
          message: string | null
          name_snapshot: string
          order_id: string
          product_id: string | null
          quantity: number
          unit_price_cents: number
          variant_id: string | null
          variant_snapshot: string | null
        }
        Insert: {
          created_at?: string
          id?: string
          message?: string | null
          name_snapshot: string
          order_id: string
          product_id?: string | null
          quantity?: number
          unit_price_cents: number
          variant_id?: string | null
          variant_snapshot?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          message?: string | null
          name_snapshot?: string
          order_id?: string
          product_id?: string | null
          quantity?: number
          unit_price_cents?: number
          variant_id?: string | null
          variant_snapshot?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          bakery_id: string
          cancelled_at: string | null
          created_at: string
          currency: string
          customer_name: string | null
          customer_phone: string | null
          delivery_address: string | null
          delivery_fee_cents: number
          delivery_lat: number | null
          delivery_lng: number | null
          delivery_notes: string | null
          delivery_quote_id: string | null
          discount_cents: number
          id: string
          idempotency_key: string | null
          paid_at: string | null
          scheduled_for: string | null
          service_fee_cents: number
          status: Database["public"]["Enums"]["order_status"]
          stripe_payment_intent_id: string | null
          subtotal_cents: number
          tax_cents: number
          tip_cents: number
          total_cents: number
          tracking_token: string
          updated_at: string
          user_id: string
        }
        Insert: {
          bakery_id: string
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          customer_name?: string | null
          customer_phone?: string | null
          delivery_address?: string | null
          delivery_fee_cents?: number
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_notes?: string | null
          delivery_quote_id?: string | null
          discount_cents?: number
          id?: string
          idempotency_key?: string | null
          paid_at?: string | null
          scheduled_for?: string | null
          service_fee_cents?: number
          status?: Database["public"]["Enums"]["order_status"]
          stripe_payment_intent_id?: string | null
          subtotal_cents?: number
          tax_cents?: number
          tip_cents?: number
          total_cents?: number
          tracking_token?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          bakery_id?: string
          cancelled_at?: string | null
          created_at?: string
          currency?: string
          customer_name?: string | null
          customer_phone?: string | null
          delivery_address?: string | null
          delivery_fee_cents?: number
          delivery_lat?: number | null
          delivery_lng?: number | null
          delivery_notes?: string | null
          delivery_quote_id?: string | null
          discount_cents?: number
          id?: string
          idempotency_key?: string | null
          paid_at?: string | null
          scheduled_for?: string | null
          service_fee_cents?: number
          status?: Database["public"]["Enums"]["order_status"]
          stripe_payment_intent_id?: string | null
          subtotal_cents?: number
          tax_cents?: number
          tip_cents?: number
          total_cents?: number
          tracking_token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "orders_bakery_id_fkey"
            columns: ["bakery_id"]
            isOneToOne: false
            referencedRelation: "bakeries"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_delivery_quote_id_fkey"
            columns: ["delivery_quote_id"]
            isOneToOne: false
            referencedRelation: "delivery_quotes"
            referencedColumns: ["id"]
          },
        ]
      }
      otp_attempts: {
        Row: {
          attempt_type: string
          created_at: string
          id: string
          identifier: string
          ip_address: string | null
          success: boolean
        }
        Insert: {
          attempt_type?: string
          created_at?: string
          id?: string
          identifier: string
          ip_address?: string | null
          success?: boolean
        }
        Update: {
          attempt_type?: string
          created_at?: string
          id?: string
          identifier?: string
          ip_address?: string | null
          success?: boolean
        }
        Relationships: []
      }
      payment_attempts: {
        Row: {
          amount_cents: number
          created_at: string
          failure_code: string | null
          failure_message: string | null
          id: string
          ip_address: string | null
          order_id: string
          status: string
          stripe_payment_intent_id: string | null
          user_agent: string | null
        }
        Insert: {
          amount_cents: number
          created_at?: string
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          ip_address?: string | null
          order_id: string
          status: string
          stripe_payment_intent_id?: string | null
          user_agent?: string | null
        }
        Update: {
          amount_cents?: number
          created_at?: string
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          ip_address?: string | null
          order_id?: string
          status?: string
          stripe_payment_intent_id?: string | null
          user_agent?: string | null
        }
        Relationships: []
      }
      payments: {
        Row: {
          amount_cents: number
          created_at: string
          currency: string
          failure_code: string | null
          failure_message: string | null
          id: string
          order_id: string
          payment_method_type: string | null
          raw: Json | null
          receipt_url: string | null
          status: string
          stripe_charge_id: string | null
          stripe_payment_intent_id: string | null
          updated_at: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          currency?: string
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          order_id: string
          payment_method_type?: string | null
          raw?: Json | null
          receipt_url?: string | null
          status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          currency?: string
          failure_code?: string | null
          failure_message?: string | null
          id?: string
          order_id?: string
          payment_method_type?: string | null
          raw?: Json | null
          receipt_url?: string | null
          status?: string
          stripe_charge_id?: string | null
          stripe_payment_intent_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      platform_config: {
        Row: {
          default_tax_region: string
          delivery_base_cents: number
          delivery_fee_default_cents: number
          delivery_per_km_cents: number
          delivery_provider: string
          id: string
          service_fee_cents: number
          updated_at: string
        }
        Insert: {
          default_tax_region?: string
          delivery_base_cents?: number
          delivery_fee_default_cents?: number
          delivery_per_km_cents?: number
          delivery_provider?: string
          id?: string
          service_fee_cents?: number
          updated_at?: string
        }
        Update: {
          default_tax_region?: string
          delivery_base_cents?: number
          delivery_fee_default_cents?: number
          delivery_per_km_cents?: number
          delivery_provider?: string
          id?: string
          service_fee_cents?: number
          updated_at?: string
        }
        Relationships: []
      }
      product_images: {
        Row: {
          alt_text: string | null
          created_at: string
          id: string
          is_primary: boolean
          product_slug: string
          public_url: string
          sort_order: number
          storage_path: string
          updated_at: string
          uploaded_by: string | null
        }
        Insert: {
          alt_text?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean
          product_slug: string
          public_url: string
          sort_order?: number
          storage_path: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Update: {
          alt_text?: string | null
          created_at?: string
          id?: string
          is_primary?: boolean
          product_slug?: string
          public_url?: string
          sort_order?: number
          storage_path?: string
          updated_at?: string
          uploaded_by?: string | null
        }
        Relationships: []
      }
      product_variants: {
        Row: {
          created_at: string
          id: string
          label: string
          price_cents: number
          product_id: string
          woo_variation_id: number | null
          sku: string | null
          stock_status: string | null
          stock_quantity: number | null
          manage_stock: boolean
          active: boolean
          attributes: Json
        }
        Insert: {
          created_at?: string
          id?: string
          label: string
          price_cents: number
          product_id: string
          woo_variation_id?: number | null
          sku?: string | null
          stock_status?: string | null
          stock_quantity?: number | null
          manage_stock?: boolean
          active?: boolean
          attributes?: Json
        }
        Update: {
          created_at?: string
          id?: string
          label?: string
          price_cents?: number
          product_id?: string
          woo_variation_id?: number | null
          sku?: string | null
          stock_status?: string | null
          stock_quantity?: number | null
          manage_stock?: boolean
          active?: boolean
          attributes?: Json
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      product_option_groups: {
        Row: { id: string; product_id: string; source_key: string; name: string; required: boolean; min_selections: number; max_selections: number; sort_order: number }
        Insert: { id?: string; product_id: string; source_key: string; name: string; required?: boolean; min_selections?: number; max_selections?: number; sort_order?: number }
        Update: { id?: string; product_id?: string; source_key?: string; name?: string; required?: boolean; min_selections?: number; max_selections?: number; sort_order?: number }
        Relationships: [{ foreignKeyName: "product_option_groups_product_id_fkey"; columns: ["product_id"]; isOneToOne: false; referencedRelation: "products"; referencedColumns: ["id"] }]
      }
      product_options: {
        Row: { id: string; option_group_id: string; source_key: string; name: string; price_delta_cents: number; sort_order: number }
        Insert: { id?: string; option_group_id: string; source_key: string; name: string; price_delta_cents?: number; sort_order?: number }
        Update: { id?: string; option_group_id?: string; source_key?: string; name?: string; price_delta_cents?: number; sort_order?: number }
        Relationships: [{ foreignKeyName: "product_options_option_group_id_fkey"; columns: ["option_group_id"]; isOneToOne: false; referencedRelation: "product_option_groups"; referencedColumns: ["id"] }]
      }
      customer_favorites: {
        Row: { user_id: string; product_id: string; created_at: string }
        Insert: { user_id: string; product_id: string; created_at?: string }
        Update: { user_id?: string; product_id?: string; created_at?: string }
        Relationships: [{ foreignKeyName: "customer_favorites_product_id_fkey"; columns: ["product_id"]; isOneToOne: false; referencedRelation: "products"; referencedColumns: ["id"] }]
      }
      products: {
        Row: {
          active: boolean
          bakery_id: string
          base_price_cents: number
          category: string | null
          created_at: string
          description: string | null
          id: string
          image_url: string | null
          name: string
          slug: string
          updated_at: string
          woo_product_id: number | null
          sku: string | null
          stock_status: string | null
          stock_quantity: number | null
          manage_stock: boolean
          permalink: string | null
          source_updated_at: string | null
        }
        Insert: {
          active?: boolean
          bakery_id: string
          base_price_cents: number
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name: string
          slug: string
          updated_at?: string
          woo_product_id?: number | null
          sku?: string | null
          stock_status?: string | null
          stock_quantity?: number | null
          manage_stock?: boolean
          permalink?: string | null
          source_updated_at?: string | null
        }
        Update: {
          active?: boolean
          bakery_id?: string
          base_price_cents?: number
          category?: string | null
          created_at?: string
          description?: string | null
          id?: string
          image_url?: string | null
          name?: string
          slug?: string
          updated_at?: string
          woo_product_id?: number | null
          sku?: string | null
          stock_status?: string | null
          stock_quantity?: number | null
          manage_stock?: boolean
          permalink?: string | null
          source_updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_bakery_id_fkey"
            columns: ["bakery_id"]
            isOneToOne: false
            referencedRelation: "bakeries"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          auth_provider: string | null
          avatar_url: string | null
          created_at: string
          default_address: string | null
          display_name: string | null
          id: string
          last_login_at: string | null
          phone: string | null
          phone_verified: boolean
          updated_at: string
        }
        Insert: {
          auth_provider?: string | null
          avatar_url?: string | null
          created_at?: string
          default_address?: string | null
          display_name?: string | null
          id: string
          last_login_at?: string | null
          phone?: string | null
          phone_verified?: boolean
          updated_at?: string
        }
        Update: {
          auth_provider?: string | null
          avatar_url?: string | null
          created_at?: string
          default_address?: string | null
          display_name?: string | null
          id?: string
          last_login_at?: string | null
          phone?: string | null
          phone_verified?: boolean
          updated_at?: string
        }
        Relationships: []
      }
      refunds: {
        Row: {
          amount_cents: number
          created_at: string
          id: string
          initiated_by: string | null
          order_id: string
          payment_id: string | null
          raw: Json | null
          reason: string | null
          status: string
          stripe_refund_id: string | null
          updated_at: string
        }
        Insert: {
          amount_cents: number
          created_at?: string
          id?: string
          initiated_by?: string | null
          order_id: string
          payment_id?: string | null
          raw?: Json | null
          reason?: string | null
          status?: string
          stripe_refund_id?: string | null
          updated_at?: string
        }
        Update: {
          amount_cents?: number
          created_at?: string
          id?: string
          initiated_by?: string | null
          order_id?: string
          payment_id?: string | null
          raw?: Json | null
          reason?: string | null
          status?: string
          stripe_refund_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      tax_rates: {
        Row: {
          active: boolean
          applies_to_delivery: boolean
          created_at: string
          id: string
          label: string
          rate: number
          region_code: string
          updated_at: string
        }
        Insert: {
          active?: boolean
          applies_to_delivery?: boolean
          created_at?: string
          id?: string
          label: string
          rate: number
          region_code: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          applies_to_delivery?: boolean
          created_at?: string
          id?: string
          label?: string
          rate?: number
          region_code?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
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
      webhook_events: {
        Row: {
          created_at: string
          error: string | null
          event_id: string | null
          event_type: string | null
          id: string
          payload: Json | null
          processing_started_at: string | null
          processing_token: string | null
          provider: string
          related_order_id: string | null
          signature_valid: boolean
          status: string
        }
        Insert: {
          created_at?: string
          error?: string | null
          event_id?: string | null
          event_type?: string | null
          id?: string
          payload?: Json | null
          processing_started_at?: string | null
          processing_token?: string | null
          provider: string
          related_order_id?: string | null
          signature_valid?: boolean
          status?: string
        }
        Update: {
          created_at?: string
          error?: string | null
          event_id?: string | null
          event_type?: string | null
          id?: string
          payload?: Json | null
          processing_started_at?: string | null
          processing_token?: string | null
          provider?: string
          related_order_id?: string | null
          signature_valid?: boolean
          status?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_checkout_order: {
        Args: { p_order: Json; p_items: Json }
        Returns: { id: string; status: Database["public"]["Enums"]["order_status"]; tracking_token: string }[]
      }
      claim_stripe_webhook_event: {
        Args: {
          p_event_id: string
          p_event_type: string
          p_payload: Json
          p_related_order_id?: string | null
        }
        Returns: {
          claim_status: string
          audit_id: string
          claim_token: string | null
        }[]
      }
      has_any_role: {
        Args: {
          _roles: Database["public"]["Enums"]["app_role"][]
          _user_id: string
        }
        Returns: boolean
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
    }
    Enums: {
      app_role:
        | "customer"
        | "vendor"
        | "admin"
        | "vendor_staff"
        | "super_admin"
        | "support_agent"
      order_status:
        | "pending_payment"
        | "paid"
        | "accepted"
        | "preparing"
        | "ready_for_pickup"
        | "out_for_delivery"
        | "delivered"
        | "cancelled"
        | "refunded"
        | "vendor_pending"
        | "courier_requested"
        | "courier_assigned"
        | "picked_up"
        | "payment_failed"
        | "failed_delivery"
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
      app_role: [
        "customer",
        "vendor",
        "admin",
        "vendor_staff",
        "super_admin",
        "support_agent",
      ],
      order_status: [
        "pending_payment",
        "paid",
        "accepted",
        "preparing",
        "ready_for_pickup",
        "out_for_delivery",
        "delivered",
        "cancelled",
        "refunded",
        "vendor_pending",
        "courier_requested",
        "courier_assigned",
        "picked_up",
        "payment_failed",
        "failed_delivery",
      ],
    },
  },
} as const
