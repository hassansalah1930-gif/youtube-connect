"use client";

import * as React from "react";
import Link from "next/link";
import { Youtube, Play, Globe, MapPin, Sparkles } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils/helpers";
import { COUNTRIES, LANGUAGES } from "@/lib/constants";

interface ChannelCardProps {
  channel: any;
  locale: 'ar' | 'en';
  variant?: 'default' | 'featured' | 'compact';
  showActions?: boolean;
}

export function ChannelCard({ channel, locale, variant = 'default', showActions = true }: ChannelCardProps) {
  const category = channel.categories;
  const country = COUNTRIES.find(c => c.code === channel.country);
  const language = LANGUAGES.find(l => l.code === channel.language);
  const t = (ar: string, en: string) => locale === 'ar' ? ar : en;

  const baseClasses = "channel-card group h-full flex flex-col";
  const variantClasses = {
    default: "",
    featured: "border-primary/20 shadow-lg",
    compact: "p-3",
  };

  return (
    <Card className={cn(baseClasses, variantClasses[variant])}>
      <div className="relative aspect-video overflow-hidden bg-muted">
        {channel.image_url ? (
          <img
            src={channel.image_url}
            alt={channel.channel_name}
            className="channel-card-image"
            loading="lazy"
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-navy-900 to-youtube-600">
            <Youtube className="h-12 w-12 text-white/50" aria-hidden="true" />
          </div>
        )}
        {channel.is_featured && (
          <span className="absolute top-2 right-2 badge badge-youtube">
            <Sparkles className="h-3 w-3 mr-1" aria-hidden="true" />
            {t('مميزة', 'Featured')}
          </span>
        )}
      </div>
      <CardContent className={cn("flex-1 flex flex-col p-4 space-y-3", variant === 'compact' && 'p-3 space-y-2')}>
        <h3 className="font-semibold text-foreground line-clamp-1">{channel.channel_name}</h3>
        <p className="text-sm text-muted-foreground line-clamp-2 flex-1">{channel.description}</p>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {category && (
            <Badge variant="secondary" className="gap-1">
              {locale === 'ar' ? category.name_ar : category.name_en}
            </Badge>
          )}
          {country && (
            <span className="flex items-center gap-1">
              <span>{country.flag}</span>
              {locale === 'ar' ? country.name_ar : country.name_en}
            </span>
          )}
          {language && (
            <span className="flex items-center gap-1">
              <Globe className="h-3 w-3" aria-hidden="true" />
              {locale === 'ar' ? language.name_ar : language.name_en}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between pt-2 border-t">
          <span className="text-xs text-muted-foreground">
            {new Date(channel.created_at).toLocaleDateString(locale === 'ar' ? 'ar-SA' : 'en-US', {
              year: 'numeric', month: 'short', day: 'numeric'
            })}
          </span>
          {showActions && (
            <Link href={channel.channel_url} target="_blank" rel="noopener noreferrer">
              <button className="btn-youtube text-sm px-3 py-1.5 rounded-lg flex items-center gap-1">
                <Play className="h-3 w-3" aria-hidden="true" />
                {t('زيارة', 'Visit')}
              </button>
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}