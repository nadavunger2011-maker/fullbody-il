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
    PostgrestVersion: "14.1"
  }
  public: {
    Tables: {
      ad_spend: {
        Row: {
          campaign: string | null
          clicks: number | null
          created_at: string
          currency: string | null
          date: string
          id: string
          impressions: number | null
          notes: string | null
          source: string
          spend: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          campaign?: string | null
          clicks?: number | null
          created_at?: string
          currency?: string | null
          date: string
          id?: string
          impressions?: number | null
          notes?: string | null
          source: string
          spend?: number
          updated_at?: string
        }
        Update: {
          campaign?: string | null
          clicks?: number | null
          created_at?: string
          currency?: string | null
          date?: string
          id?: string
          impressions?: number | null
          notes?: string | null
          source?: string
          spend?: number
          updated_at?: string
        }
        Relationships: []
      }
      analytics_events: {
        Row: {
          created_at: string
          currency: string | null
          duration_seconds: number | null
          event_type: string
          exit_destination: string | null
          id: string
          is_returning_visitor: boolean | null
          order_id: string | null
          order_total: number | null
          page_path: string | null
          price: number | null
          product_handle: string | null
          product_id: string | null
          product_title: string | null
          quantity: number | null
          referrer: string | null
          screen_width: number | null
          session_id: string | null
          source: string | null
          user_agent: string | null
          user_email: string | null
          user_name: string | null
          user_phone: string | null
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          variant_id: string | null
          variant_title: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          currency?: string | null
          duration_seconds?: number | null
          event_type: string
          exit_destination?: string | null
          id?: string
          is_returning_visitor?: boolean | null
          order_id?: string | null
          order_total?: number | null
          page_path?: string | null
          price?: number | null
          product_handle?: string | null
          product_id?: string | null
          product_title?: string | null
          quantity?: number | null
          referrer?: string | null
          screen_width?: number | null
          session_id?: string | null
          source?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_name?: string | null
          user_phone?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          variant_id?: string | null
          variant_title?: string | null
        }
        Update: {
          created_at?: string
          currency?: string | null
          duration_seconds?: number | null
          event_type?: string
          exit_destination?: string | null
          id?: string
          is_returning_visitor?: boolean | null
          order_id?: string | null
          order_total?: number | null
          page_path?: string | null
          price?: number | null
          product_handle?: string | null
          product_id?: string | null
          product_title?: string | null
          quantity?: number | null
          referrer?: string | null
          screen_width?: number | null
          session_id?: string | null
          source?: string | null
          user_agent?: string | null
          user_email?: string | null
          user_name?: string | null
          user_phone?: string | null
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          variant_id?: string | null
          variant_title?: string | null
        }
        Relationships: []
      }
      app_settings: {
        Row: {
          created_at: string
          id: string
          key: string
          updated_at: string
          value: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          key: string
          updated_at?: string
          value?: string | null
        }
        Update: {
          created_at?: string
          id?: string
          key?: string
          updated_at?: string
          value?: string | null
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          category: string
          category_id: string
          content: string
          created_at: string
          date: string
          excerpt: string
          faq: Json | null
          fb_caption: string | null
          id: string
          ig_caption: string | null
          image: string | null
          is_social_synced: boolean
          li_caption: string | null
          merged_into: string | null
          meta_description: string
          noindex: boolean
          proposed_slug: string | null
          published: boolean
          read_time: number
          related_product_handles: string[] | null
          slug: string
          title: string
          topic_key: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category: string
          category_id: string
          content: string
          created_at?: string
          date?: string
          excerpt: string
          faq?: Json | null
          fb_caption?: string | null
          id?: string
          ig_caption?: string | null
          image?: string | null
          is_social_synced?: boolean
          li_caption?: string | null
          merged_into?: string | null
          meta_description: string
          noindex?: boolean
          proposed_slug?: string | null
          published?: boolean
          read_time?: number
          related_product_handles?: string[] | null
          slug: string
          title: string
          topic_key?: string | null
          updated_at?: string
        }
        Update: {
          category?: string
          category_id?: string
          content?: string
          created_at?: string
          date?: string
          excerpt?: string
          faq?: Json | null
          fb_caption?: string | null
          id?: string
          ig_caption?: string | null
          image?: string | null
          is_social_synced?: boolean
          li_caption?: string | null
          merged_into?: string | null
          meta_description?: string
          noindex?: boolean
          proposed_slug?: string | null
          published?: boolean
          read_time?: number
          related_product_handles?: string[] | null
          slug?: string
          title?: string
          topic_key?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      blog_redirects: {
        Row: {
          created_at: string
          new_slug: string
          old_slug: string
          reason: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          new_slug: string
          old_slug: string
          reason?: string
        }
        Update: {
          created_at?: string
          new_slug?: string
          old_slug?: string
          reason?: string
        }
        Relationships: []
      }
      cookbook_subscribers: {
        Row: {
          consent_text: string
          created_at: string
          email: string
          first_name: string | null
          id: string
          marketing_consent: boolean
          sender_synced_at: string | null
          source: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
        }
        ComputedFields: never
        Insert: {
          consent_text?: string
          created_at?: string
          email: string
          first_name?: string | null
          id?: string
          marketing_consent?: boolean
          sender_synced_at?: string | null
          source?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Update: {
          consent_text?: string
          created_at?: string
          email?: string
          first_name?: string | null
          id?: string
          marketing_consent?: boolean
          sender_synced_at?: string | null
          source?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
        }
        Relationships: []
      }
      daily_checkins: {
        Row: {
          checkin_date: string
          created_at: string
          diet_done: boolean
          id: string
          lead_id: string | null
          shake_done: boolean
          updated_at: string
          workout_done: boolean
        }
        ComputedFields: never
        Insert: {
          checkin_date: string
          created_at?: string
          diet_done?: boolean
          id?: string
          lead_id?: string | null
          shake_done?: boolean
          updated_at?: string
          workout_done?: boolean
        }
        Update: {
          checkin_date?: string
          created_at?: string
          diet_done?: boolean
          id?: string
          lead_id?: string | null
          shake_done?: boolean
          updated_at?: string
          workout_done?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "daily_checkins_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      email_sends: {
        Row: {
          created_at: string
          error: string | null
          id: string
          lead_id: string | null
          provider_message_id: string | null
          recipient: string
          status: string
          template: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          id?: string
          lead_id?: string | null
          provider_message_id?: string | null
          recipient: string
          status?: string
          template: string
        }
        Update: {
          created_at?: string
          error?: string | null
          id?: string
          lead_id?: string | null
          provider_message_id?: string | null
          recipient?: string
          status?: string
          template?: string
        }
        Relationships: [
          {
            foreignKeyName: "email_sends_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      impact_actions: {
        Row: {
          action_id: string
          action_tracker: string | null
          amount: number | null
          campaign_name: string | null
          clearing_date: string | null
          currency: string | null
          event_date: string | null
          locking_date: string | null
          payout: number | null
          raw: NonNullable<Json>
          referring_type: string | null
          referring_url: string | null
          shared_id: string | null
          state: string | null
          subid1: string | null
          subid2: string | null
          subid3: string | null
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          action_id: string
          action_tracker?: string | null
          amount?: number | null
          campaign_name?: string | null
          clearing_date?: string | null
          currency?: string | null
          event_date?: string | null
          locking_date?: string | null
          payout?: number | null
          raw: NonNullable<Json>
          referring_type?: string | null
          referring_url?: string | null
          shared_id?: string | null
          state?: string | null
          subid1?: string | null
          subid2?: string | null
          subid3?: string | null
          synced_at?: string
        }
        Update: {
          action_id?: string
          action_tracker?: string | null
          amount?: number | null
          campaign_name?: string | null
          clearing_date?: string | null
          currency?: string | null
          event_date?: string | null
          locking_date?: string | null
          payout?: number | null
          raw?: NonNullable<Json>
          referring_type?: string | null
          referring_url?: string | null
          shared_id?: string | null
          state?: string | null
          subid1?: string | null
          subid2?: string | null
          subid3?: string | null
          synced_at?: string
        }
        Relationships: []
      }
      impact_clicks_daily: {
        Row: {
          clicks: number
          date: string
          subid1: string
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          clicks?: number
          date: string
          subid1?: string
          synced_at?: string
        }
        Update: {
          clicks?: number
          date?: string
          subid1?: string
          synced_at?: string
        }
        Relationships: []
      }
      impact_daily: {
        Row: {
          actions: number
          clicks: number
          currency: string
          date: string
          payout: number
          sale_amount: number
          synced_at: string
        }
        ComputedFields: never
        Insert: {
          actions?: number
          clicks?: number
          currency?: string
          date: string
          payout?: number
          sale_amount?: number
          synced_at?: string
        }
        Update: {
          actions?: number
          clicks?: number
          currency?: string
          date?: string
          payout?: number
          sale_amount?: number
          synced_at?: string
        }
        Relationships: []
      }
      instagram_publish_days: {
        Row: {
          claimed_at: string
          local_date: string
          post_id: string
        }
        ComputedFields: never
        Insert: {
          claimed_at?: string
          local_date: string
          post_id: string
        }
        Update: {
          claimed_at?: string
          local_date?: string
          post_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "instagram_publish_days_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "social_posts"
            referencedColumns: ["id"]
          },
        ]
      }
      leads: {
        Row: {
          activity: number | null
          age: number | null
          created_at: string
          days: number | null
          email: string | null
          experience_level: string | null
          flavor: string | null
          gender: string | null
          goal: string | null
          height: number | null
          id: string
          kosher: boolean | null
          last_seen_at: string | null
          name: string
          phone: string
          program_start_date: string | null
          target_calories: number | null
          weight: number | null
        }
        ComputedFields: never
        Insert: {
          activity?: number | null
          age?: number | null
          created_at?: string
          days?: number | null
          email?: string | null
          experience_level?: string | null
          flavor?: string | null
          gender?: string | null
          goal?: string | null
          height?: number | null
          id?: string
          kosher?: boolean | null
          last_seen_at?: string | null
          name: string
          phone: string
          program_start_date?: string | null
          target_calories?: number | null
          weight?: number | null
        }
        Update: {
          activity?: number | null
          age?: number | null
          created_at?: string
          days?: number | null
          email?: string | null
          experience_level?: string | null
          flavor?: string | null
          gender?: string | null
          goal?: string | null
          height?: number | null
          id?: string
          kosher?: boolean | null
          last_seen_at?: string | null
          name?: string
          phone?: string
          program_start_date?: string | null
          target_calories?: number | null
          weight?: number | null
        }
        Relationships: []
      }
      plans: {
        Row: {
          created_at: string
          form_data: Json | null
          id: string
          lead_id: string | null
          results_data: Json | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          form_data?: Json | null
          id?: string
          lead_id?: string | null
          results_data?: Json | null
        }
        Update: {
          created_at?: string
          form_data?: Json | null
          id?: string
          lead_id?: string | null
          results_data?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "plans_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      product_reviews: {
        Row: {
          content: string
          created_at: string
          id: string
          is_approved: boolean
          is_verified_purchase: boolean
          product_handle: string
          rating: number
          reviewer_email: string | null
          reviewer_name: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          is_approved?: boolean
          is_verified_purchase?: boolean
          product_handle: string
          rating: number
          reviewer_email?: string | null
          reviewer_name: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          is_approved?: boolean
          is_verified_purchase?: boolean
          product_handle?: string
          rating?: number
          reviewer_email?: string | null
          reviewer_name?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      recipes: {
        Row: {
          badges: string[]
          calories: number
          category: string
          created_at: string
          emoji: string
          id: string
          image_url: string | null
          ingredients: string[]
          prep_minutes: number
          product_handle: string
          product_name: string
          protein: number
          published: boolean
          sort_order: number
          steps: string[]
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          badges?: string[]
          calories?: number
          category: string
          created_at?: string
          emoji?: string
          id: string
          image_url?: string | null
          ingredients?: string[]
          prep_minutes?: number
          product_handle?: string
          product_name?: string
          protein?: number
          published?: boolean
          sort_order?: number
          steps?: string[]
          title: string
          updated_at?: string
        }
        Update: {
          badges?: string[]
          calories?: number
          category?: string
          created_at?: string
          emoji?: string
          id?: string
          image_url?: string | null
          ingredients?: string[]
          prep_minutes?: number
          product_handle?: string
          product_name?: string
          protein?: number
          published?: boolean
          sort_order?: number
          steps?: string[]
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      site_promo: {
        Row: {
          active: boolean
          code: string
          created_at: string
          detail: string | null
          expires_at: string
          headline: string
          id: string
          status_note: string | null
          sub_id: string
          target_url: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          code: string
          created_at?: string
          detail?: string | null
          expires_at: string
          headline: string
          id?: string
          status_note?: string | null
          sub_id?: string
          target_url: string
        }
        Update: {
          active?: boolean
          code?: string
          created_at?: string
          detail?: string | null
          expires_at?: string
          headline?: string
          id?: string
          status_note?: string | null
          sub_id?: string
          target_url?: string
        }
        Relationships: []
      }
      social_posts: {
        Row: {
          caption: string
          created_at: string
          error: string | null
          id: string
          image_urls: string[]
          permalink: string | null
          platform: string
          provider_post_id: string | null
          published_at: string | null
          scheduled_at: string | null
          scheduled_for: string | null
          sort_order: number
          status: string
          title: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          caption: string
          created_at?: string
          error?: string | null
          id?: string
          image_urls?: string[]
          permalink?: string | null
          platform?: string
          provider_post_id?: string | null
          published_at?: string | null
          scheduled_at?: string | null
          scheduled_for?: string | null
          sort_order?: number
          status?: string
          title?: string | null
          updated_at?: string
        }
        Update: {
          caption?: string
          created_at?: string
          error?: string | null
          id?: string
          image_urls?: string[]
          permalink?: string | null
          platform?: string
          provider_post_id?: string | null
          published_at?: string | null
          scheduled_at?: string | null
          scheduled_for?: string | null
          sort_order?: number
          status?: string
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      telegram_posts: {
        Row: {
          body_html: string
          button_text: string | null
          button_url: string | null
          created_at: string
          error: string | null
          id: string
          image_url: string | null
          published_at: string | null
          scheduled_for: string
          status: string
          sub_id: string
          telegram_message_id: number | null
          title: string
        }
        ComputedFields: never
        Insert: {
          body_html: string
          button_text?: string | null
          button_url?: string | null
          created_at?: string
          error?: string | null
          id?: string
          image_url?: string | null
          published_at?: string | null
          scheduled_for: string
          status?: string
          sub_id: string
          telegram_message_id?: number | null
          title: string
        }
        Update: {
          body_html?: string
          button_text?: string | null
          button_url?: string | null
          created_at?: string
          error?: string | null
          id?: string
          image_url?: string | null
          published_at?: string | null
          scheduled_for?: string
          status?: string
          sub_id?: string
          telegram_message_id?: number | null
          title?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_instagram_daily_post: {
        Args: { _post_id: string }
        Returns: boolean
      }
      claim_telegram_post: {
        Args: Record<PropertyKey, never>
        Returns: {
          body_html: string
          button_text: string | null
          button_url: string | null
          created_at: string
          error: string | null
          id: string
          image_url: string | null
          published_at: string | null
          scheduled_for: string
          status: string
          sub_id: string
          telegram_message_id: number | null
          title: string
        }[]
        SetofOptions: {
          from: "*"
          to: "telegram_posts"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      create_plan_lead: {
        Args: {
          _activity: number
          _age: number
          _days: number
          _email: string
          _experience_level: string
          _flavor: string
          _form_data?: Json
          _gender: string
          _goal: string
          _height: number
          _kosher: boolean
          _name: string
          _phone: string
          _program_start_date: string
          _results_data?: Json
          _target_calories: number
          _weight: number
        }
        Returns: string
      }
      get_lead_checkins: {
        Args: { _lead_id: string }
        Returns: {
          checkin_date: string
          diet_done: boolean
          shake_done: boolean
          workout_done: boolean
        }[]
      }
      get_lead_dashboard: { Args: { _lead_id: string }; Returns: Json }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      save_lead_checkin: {
        Args: {
          _checkin_date: string
          _diet_done: boolean
          _lead_id: string
          _shake_done: boolean
          _workout_done: boolean
        }
        Returns: undefined
      }
      telegram_article_url: {
        Args: { _path: string; _sub_id: string }
        Returns: string
      }
      telegram_iherb_url: {
        Args: { _product_url: string; _sub_id: string }
        Returns: string
      }
      touch_lead_seen: { Args: { _lead_id: string }; Returns: undefined }
      uri_encode_component: { Args: { _t: string }; Returns: string }
    }
    Enums: {
      app_role: "admin" | "user"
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
      app_role: ["admin", "user"],
    },
  },
} as const
