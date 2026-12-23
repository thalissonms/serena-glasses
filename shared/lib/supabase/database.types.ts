/**
 * Types: Database — definições de tipos TypeScript do schema público PostgreSQL no Supabase.
 *
 * Gerado a partir do projeto Supabase ativo para tipar todos os clientes e queries.
 *
 * Usado em: shared/lib/supabase/*, src/proxy.ts, services e routes.
 */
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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      app_secrets: {
        Row: {
          key: string
          updated_at: string | null
          value: string
        }
        ComputedFields: never
        Insert: {
          key: string
          updated_at?: string | null
          value: string
        }
        Update: {
          key?: string
          updated_at?: string | null
          value?: string
        }
        Relationships: []
      }
      categories: {
        Row: {
          active: boolean
          created_at: string | null
          display_order: number
          href_override: string | null
          icon_name: string
          id: string
          kind: string
          name_en: string | null
          name_es: string | null
          name_pt: string
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string | null
          display_order?: number
          href_override?: string | null
          icon_name: string
          id?: string
          kind?: string
          name_en?: string | null
          name_es?: string | null
          name_pt: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          active?: boolean
          created_at?: string | null
          display_order?: number
          href_override?: string | null
          icon_name?: string
          id?: string
          kind?: string
          name_en?: string | null
          name_es?: string | null
          name_pt?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      coupon_usages: {
        Row: {
          coupon_id: string
          created_at: string
          discount_applied_cents: number
          email: string
          id: string
          order_id: string
        }
        ComputedFields: never
        Insert: {
          coupon_id: string
          created_at?: string
          discount_applied_cents: number
          email: string
          id?: string
          order_id: string
        }
        Update: {
          coupon_id?: string
          created_at?: string
          discount_applied_cents?: number
          email?: string
          id?: string
          order_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupon_usages_coupon_id_fkey"
            columns: ["coupon_id"]
            isOneToOne: false
            referencedRelation: "coupons"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "coupon_usages_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      coupons: {
        Row: {
          active: boolean
          applicable_categories: string[] | null
          applicable_product_ids: string[] | null
          applies_to: string
          code: string
          created_at: string
          description: string | null
          discount_type: string
          discount_value: number
          first_purchase_only: boolean
          free_shipping: boolean
          id: string
          max_discount_cents: number | null
          min_order_cents: number
          updated_at: string
          usage_limit_per_email: number
          usage_limit_total: number | null
          valid_from: string
          valid_until: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          applicable_categories?: string[] | null
          applicable_product_ids?: string[] | null
          applies_to?: string
          code: string
          created_at?: string
          description?: string | null
          discount_type: string
          discount_value: number
          first_purchase_only?: boolean
          free_shipping?: boolean
          id?: string
          max_discount_cents?: number | null
          min_order_cents?: number
          updated_at?: string
          usage_limit_per_email?: number
          usage_limit_total?: number | null
          valid_from?: string
          valid_until?: string | null
        }
        Update: {
          active?: boolean
          applicable_categories?: string[] | null
          applicable_product_ids?: string[] | null
          applies_to?: string
          code?: string
          created_at?: string
          description?: string | null
          discount_type?: string
          discount_value?: number
          first_purchase_only?: boolean
          free_shipping?: boolean
          id?: string
          max_discount_cents?: number | null
          min_order_cents?: number
          updated_at?: string
          usage_limit_per_email?: number
          usage_limit_total?: number | null
          valid_from?: string
          valid_until?: string | null
        }
        Relationships: []
      }
      email_rate_limit: {
        Row: {
          email: string
          id: string
          sent_at: string | null
        }
        ComputedFields: never
        Insert: {
          email: string
          id?: string
          sent_at?: string | null
        }
        Update: {
          email?: string
          id?: string
          sent_at?: string | null
        }
        Relationships: []
      }
      error_logs: {
        Row: {
          created_at: string | null
          error_message: string | null
          event_type: string
          id: string
          payload: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          error_message?: string | null
          event_type: string
          id?: string
          payload?: Json | null
        }
        Update: {
          created_at?: string | null
          error_message?: string | null
          event_type?: string
          id?: string
          payload?: Json | null
        }
        Relationships: []
      }
      home_section_products: {
        Row: {
          created_at: string
          id: string
          position: number
          product_id: string
          section_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          position?: number
          product_id: string
          section_id: string
        }
        Update: {
          created_at?: string
          id?: string
          position?: number
          product_id?: string
          section_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_section_products_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_section_products_section_id_fkey"
            columns: ["section_id"]
            isOneToOne: false
            referencedRelation: "home_sections"
            referencedColumns: ["id"]
          },
        ]
      }
      home_sections: {
        Row: {
          active: boolean
          category_id: string | null
          created_at: string
          display_order: number
          id: string
          is_special_component: boolean
          subcategory_id: string | null
          title_pt: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_special_component?: boolean
          subcategory_id?: string | null
          title_pt: string
          type: string
          updated_at?: string
        }
        Update: {
          active?: boolean
          category_id?: string | null
          created_at?: string
          display_order?: number
          id?: string
          is_special_component?: boolean
          subcategory_id?: string | null
          title_pt?: string
          type?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "home_sections_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "home_sections_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
        ]
      }
      home_stories: {
        Row: {
          active: boolean
          avatar_label: string | null
          created_at: string | null
          cta_label_en: string | null
          cta_label_es: string | null
          cta_label_pt: string | null
          cta_url: string | null
          display_order: number
          ends_at: string | null
          id: string
          kind: string
          media_type: string | null
          media_url: string | null
          product_id: string | null
          starts_at: string | null
          subtitle_en: string | null
          subtitle_es: string | null
          subtitle_pt: string | null
          title_en: string | null
          title_es: string | null
          title_pt: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          avatar_label?: string | null
          created_at?: string | null
          cta_label_en?: string | null
          cta_label_es?: string | null
          cta_label_pt?: string | null
          cta_url?: string | null
          display_order?: number
          ends_at?: string | null
          id?: string
          kind: string
          media_type?: string | null
          media_url?: string | null
          product_id?: string | null
          starts_at?: string | null
          subtitle_en?: string | null
          subtitle_es?: string | null
          subtitle_pt?: string | null
          title_en?: string | null
          title_es?: string | null
          title_pt?: string | null
          updated_at?: string | null
        }
        Update: {
          active?: boolean
          avatar_label?: string | null
          created_at?: string | null
          cta_label_en?: string | null
          cta_label_es?: string | null
          cta_label_pt?: string | null
          cta_url?: string | null
          display_order?: number
          ends_at?: string | null
          id?: string
          kind?: string
          media_type?: string | null
          media_url?: string | null
          product_id?: string | null
          starts_at?: string | null
          subtitle_en?: string | null
          subtitle_es?: string | null
          subtitle_pt?: string | null
          title_en?: string | null
          title_es?: string | null
          title_pt?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "home_stories_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      order_access_tokens: {
        Row: {
          created_at: string | null
          expires_at: string
          id: string
          order_id: string
          token: string
          type: string
          used_at: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          expires_at: string
          id?: string
          order_id: string
          token: string
          type?: string
          used_at?: string | null
        }
        Update: {
          created_at?: string | null
          expires_at?: string
          id?: string
          order_id?: string
          token?: string
          type?: string
          used_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_access_tokens_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      order_items: {
        Row: {
          color_name: string
          created_at: string | null
          id: string
          image_url: string | null
          order_id: string
          price: number
          product_id: string
          product_name: string
          quantity: number
          variant_id: string
        }
        ComputedFields: never
        Insert: {
          color_name: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          order_id: string
          price: number
          product_id: string
          product_name: string
          quantity: number
          variant_id: string
        }
        Update: {
          color_name?: string
          created_at?: string | null
          id?: string
          image_url?: string | null
          order_id?: string
          price?: number
          product_id?: string
          product_name?: string
          quantity?: number
          variant_id?: string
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
      order_tracking_events: {
        Row: {
          created_at: string | null
          description: string
          id: string
          location: string | null
          occurred_at: string
          order_id: string
          raw: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          description: string
          id?: string
          location?: string | null
          occurred_at: string
          order_id: string
          raw?: Json | null
        }
        Update: {
          created_at?: string | null
          description?: string
          id?: string
          location?: string | null
          occurred_at?: string
          order_id?: string
          raw?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "order_tracking_events_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          anonymous_id: string | null
          birth_date: string | null
          cancel_reason: string | null
          cancelled_at: string | null
          cep: string
          city: string
          complement: string | null
          coupon_code: string | null
          cpf: string
          created_at: string | null
          delivered_at: string | null
          delivery_email_sent_at: string | null
          discount: number
          email: string
          email_sent_at: string | null
          expires_at: string | null
          full_name: string
          id: string
          installments: number | null
          me_label_url: string | null
          me_order_id: string | null
          me_status: string | null
          mp_payment_id: string | null
          neighborhood: string
          order_number: string
          paid_at: string | null
          payment_attempts: number
          payment_error: Json | null
          payment_method: string
          phone: string | null
          shipped_at: string | null
          shipping: number
          shipping_service_id: number | null
          shipping_service_name: string | null
          state: string
          status: string
          street: string
          street_number: string
          subtotal: number
          total: number
          tracking_carrier: string | null
          tracking_code: string | null
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous_id?: string | null
          birth_date?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cep: string
          city: string
          complement?: string | null
          coupon_code?: string | null
          cpf: string
          created_at?: string | null
          delivered_at?: string | null
          delivery_email_sent_at?: string | null
          discount?: number
          email: string
          email_sent_at?: string | null
          expires_at?: string | null
          full_name: string
          id?: string
          installments?: number | null
          me_label_url?: string | null
          me_order_id?: string | null
          me_status?: string | null
          mp_payment_id?: string | null
          neighborhood: string
          order_number: string
          paid_at?: string | null
          payment_attempts?: number
          payment_error?: Json | null
          payment_method: string
          phone?: string | null
          shipped_at?: string | null
          shipping?: number
          shipping_service_id?: number | null
          shipping_service_name?: string | null
          state: string
          status?: string
          street: string
          street_number: string
          subtotal: number
          total: number
          tracking_carrier?: string | null
          tracking_code?: string | null
          updated_at?: string | null
        }
        Update: {
          anonymous_id?: string | null
          birth_date?: string | null
          cancel_reason?: string | null
          cancelled_at?: string | null
          cep?: string
          city?: string
          complement?: string | null
          coupon_code?: string | null
          cpf?: string
          created_at?: string | null
          delivered_at?: string | null
          delivery_email_sent_at?: string | null
          discount?: number
          email?: string
          email_sent_at?: string | null
          expires_at?: string | null
          full_name?: string
          id?: string
          installments?: number | null
          me_label_url?: string | null
          me_order_id?: string | null
          me_status?: string | null
          mp_payment_id?: string | null
          neighborhood?: string
          order_number?: string
          paid_at?: string | null
          payment_attempts?: number
          payment_error?: Json | null
          payment_method?: string
          phone?: string | null
          shipped_at?: string | null
          shipping?: number
          shipping_service_id?: number | null
          shipping_service_name?: string | null
          state?: string
          status?: string
          street?: string
          street_number?: string
          subtotal?: number
          total?: number
          tracking_carrier?: string | null
          tracking_code?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      product_images: {
        Row: {
          alt: string | null
          created_at: string | null
          id: string
          position: number | null
          product_id: string
          url: string
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          alt?: string | null
          created_at?: string | null
          id?: string
          position?: number | null
          product_id: string
          url: string
          variant_id?: string | null
        }
        Update: {
          alt?: string | null
          created_at?: string | null
          id?: string
          position?: number | null
          product_id?: string
          url?: string
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "product_images_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_images_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews: {
        Row: {
          anonymous_id: string | null
          author_name: string
          city: string | null
          comment: string | null
          created_at: string | null
          id: string
          order_id: string | null
          product_id: string
          purchased_at: string | null
          rating: number
          review_submitted_at: string | null
          review_token: string | null
          review_token_expires_at: string | null
          status: string
          user_id: string | null
          verified: boolean | null
        }
        ComputedFields: never
        Insert: {
          anonymous_id?: string | null
          author_name: string
          city?: string | null
          comment?: string | null
          created_at?: string | null
          id?: string
          order_id?: string | null
          product_id: string
          purchased_at?: string | null
          rating: number
          review_submitted_at?: string | null
          review_token?: string | null
          review_token_expires_at?: string | null
          status?: string
          user_id?: string | null
          verified?: boolean | null
        }
        Update: {
          anonymous_id?: string | null
          author_name?: string
          city?: string | null
          comment?: string | null
          created_at?: string | null
          id?: string
          order_id?: string | null
          product_id?: string
          purchased_at?: string | null
          rating?: number
          review_submitted_at?: string | null
          review_token?: string | null
          review_token_expires_at?: string | null
          status?: string
          user_id?: string | null
          verified?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "product_reviews_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_reviews_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      product_subcategories: {
        Row: {
          product_id: string
          subcategory_id: string
        }
        ComputedFields: never
        Insert: {
          product_id: string
          subcategory_id: string
        }
        Update: {
          product_id?: string
          subcategory_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "product_subcategories_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "product_subcategories_subcategory_id_fkey"
            columns: ["subcategory_id"]
            isOneToOne: false
            referencedRelation: "subcategories"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          color_hex: string
          color_name: string
          created_at: string | null
          id: string
          in_stock: boolean | null
          product_id: string
          stock_quantity: number
          updated_at: string | null
          variant_code: string | null
        }
        ComputedFields: never
        Insert: {
          color_hex: string
          color_name: string
          created_at?: string | null
          id?: string
          in_stock?: boolean | null
          product_id: string
          stock_quantity?: number
          updated_at?: string | null
          variant_code?: string | null
        }
        Update: {
          color_hex?: string
          color_name?: string
          created_at?: string | null
          id?: string
          in_stock?: boolean | null
          product_id?: string
          stock_quantity?: number
          updated_at?: string | null
          variant_code?: string | null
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
      products: {
        Row: {
          active: boolean | null
          category_id: string | null
          code: string | null
          compare_at_price: number | null
          created_at: string | null
          description: string | null
          dimensions: string | null
          featured: boolean | null
          frame_material: string | null
          frame_shape: string | null
          id: string
          included_accessories: string[] | null
          is_new: boolean | null
          is_outlet: boolean | null
          is_sale: boolean | null
          lens_type: string | null
          max_installments: number
          name: string
          price: number
          rating_average: number | null
          rating_count: number | null
          seo_description: string | null
          seo_keywords: string[] | null
          seo_title: string | null
          short_description: string | null
          slug: string
          tags: string[] | null
          updated_at: string | null
          uv_protection: boolean | null
          video_url: string | null
          weight: number
        }
        ComputedFields: never
        Insert: {
          active?: boolean | null
          category_id?: string | null
          code?: string | null
          compare_at_price?: number | null
          created_at?: string | null
          description?: string | null
          dimensions?: string | null
          featured?: boolean | null
          frame_material?: string | null
          frame_shape?: string | null
          id?: string
          included_accessories?: string[] | null
          is_new?: boolean | null
          is_outlet?: boolean | null
          is_sale?: boolean | null
          lens_type?: string | null
          max_installments?: number
          name: string
          price: number
          rating_average?: number | null
          rating_count?: number | null
          seo_description?: string | null
          seo_keywords?: string[] | null
          seo_title?: string | null
          short_description?: string | null
          slug: string
          tags?: string[] | null
          updated_at?: string | null
          uv_protection?: boolean | null
          video_url?: string | null
          weight: number
        }
        Update: {
          active?: boolean | null
          category_id?: string | null
          code?: string | null
          compare_at_price?: number | null
          created_at?: string | null
          description?: string | null
          dimensions?: string | null
          featured?: boolean | null
          frame_material?: string | null
          frame_shape?: string | null
          id?: string
          included_accessories?: string[] | null
          is_new?: boolean | null
          is_outlet?: boolean | null
          is_sale?: boolean | null
          lens_type?: string | null
          max_installments?: number
          name?: string
          price?: number
          rating_average?: number | null
          rating_count?: number | null
          seo_description?: string | null
          seo_keywords?: string[] | null
          seo_title?: string | null
          short_description?: string | null
          slug?: string
          tags?: string[] | null
          updated_at?: string | null
          uv_protection?: boolean | null
          video_url?: string | null
          weight?: number
        }
        Relationships: [
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string | null
          id: string
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string | null
          id: string
          role?: string
        }
        Update: {
          created_at?: string | null
          id?: string
          role?: string
        }
        Relationships: []
      }
      site_banners: {
        Row: {
          active: boolean
          bg_color: string
          created_at: string | null
          dismissible: boolean
          display_order: number
          ends_at: string | null
          id: string
          link_url: string | null
          message_en: string | null
          message_es: string | null
          message_pt: string
          starts_at: string | null
          text_color: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          bg_color?: string
          created_at?: string | null
          dismissible?: boolean
          display_order?: number
          ends_at?: string | null
          id?: string
          link_url?: string | null
          message_en?: string | null
          message_es?: string | null
          message_pt: string
          starts_at?: string | null
          text_color?: string
          updated_at?: string | null
        }
        Update: {
          active?: boolean
          bg_color?: string
          created_at?: string | null
          dismissible?: boolean
          display_order?: number
          ends_at?: string | null
          id?: string
          link_url?: string | null
          message_en?: string | null
          message_es?: string | null
          message_pt?: string
          starts_at?: string | null
          text_color?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      site_highlight: {
        Row: {
          id: number
          image_url_dark: string
          image_url_light: string
          position: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id: number
          image_url_dark: string
          image_url_light: string
          position?: number
          updated_at?: string
        }
        Update: {
          id?: number
          image_url_dark?: string
          image_url_light?: string
          position?: number
          updated_at?: string
        }
        Relationships: []
      }
      site_settings: {
        Row: {
          description: string | null
          key: string
          updated_at: string | null
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          description?: string | null
          key: string
          updated_at?: string | null
          value: NonNullable<Json>
        }
        Update: {
          description?: string | null
          key?: string
          updated_at?: string | null
          value?: NonNullable<Json>
        }
        Relationships: []
      }
      subcategories: {
        Row: {
          active: boolean
          category_id: string
          created_at: string | null
          display_order: number
          id: string
          name_en: string | null
          name_es: string | null
          name_pt: string
          slug: string
          updated_at: string | null
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          category_id: string
          created_at?: string | null
          display_order?: number
          id?: string
          name_en?: string | null
          name_es?: string | null
          name_pt: string
          slug: string
          updated_at?: string | null
        }
        Update: {
          active?: boolean
          category_id?: string
          created_at?: string | null
          display_order?: number
          id?: string
          name_en?: string | null
          name_es?: string | null
          name_pt?: string
          slug?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "subcategories_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      users: {
        Row: {
          anonymous_id: string | null
          created_at: string | null
          email: string
          has_password: boolean | null
          id: string
          name: string | null
          phone: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous_id?: string | null
          created_at?: string | null
          email: string
          has_password?: boolean | null
          id?: string
          name?: string | null
          phone?: string | null
        }
        Update: {
          anonymous_id?: string | null
          created_at?: string | null
          email?: string
          has_password?: boolean | null
          id?: string
          name?: string | null
          phone?: string | null
        }
        Relationships: []
      }
      wishlist_items: {
        Row: {
          anonymous_id: string | null
          created_at: string | null
          id: string
          product_id: string
          user_id: string | null
          variant_id: string | null
        }
        ComputedFields: never
        Insert: {
          anonymous_id?: string | null
          created_at?: string | null
          id?: string
          product_id: string
          user_id?: string | null
          variant_id?: string | null
        }
        Update: {
          anonymous_id?: string | null
          created_at?: string | null
          id?: string
          product_id?: string
          user_id?: string | null
          variant_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "wishlist_items_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlist_items_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wishlist_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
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
