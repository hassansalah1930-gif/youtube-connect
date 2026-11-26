"use client";

import * as React from "react";
import { Metadata } from "next";
import { Mail, MapPin, Clock, Send, Loader2, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "@/hooks/use-toast";
import { useLanguage } from "@/components/providers/language-provider";
import { DEFAULT_SEO } from "@/lib/constants";
import { cn } from "@/lib/utils/helpers";

interface PageProps {
  params: { locale: string };
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const locale = params.locale as 'ar' | 'en';
  return {
    title: locale === 'ar' ? 'تواصل معنا - YouTube Connect' : 'Contact Us - YouTube Connect',
    description: locale === 'ar'
      ? 'تواصل مع فريق YouTube Connect للاستفسارات والاقتراحات والبلاغات.'
      : 'Contact the YouTube Connect team for inquiries, suggestions, and reports.',
  };
}

export default function ContactPage({ params }: PageProps) {
  const locale = params.locale as 'ar' | 'en';
  const { t } = useLanguage();

  const [formData, setFormData] = React.useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const [submitting, setSubmitting] = React.useState(false);
  const [submitted, setSubmitted] = React.useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = locale === 'ar' ? 'الاسم مطلوب' : 'Name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = locale === 'ar' ? 'البريد الإلكتروني مطلوب' : 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = locale === 'ar' ? 'بريد إلكتروني غير صحيح' : 'Invalid email address';
    }

    if (!formData.subject.trim()) {
      newErrors.subject = locale === 'ar' ? 'الموضوع مطلوب' : 'Subject is required';
    }

    if (!formData.message.trim()) {
      newErrors.message = locale === 'ar' ? 'الرسالة مطلوبة' : 'Message is required';
    } else if (formData.message.trim().length < 10) {
      newErrors.message = locale === 'ar' ? 'الرسالة يجب أن تكون 10 أحرف على الأقل' : 'Message must be at least 10 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setSubmitting(true);

    try {
      // In a real app, this would send to an API endpoint
      // For now, we'll simulate success
      await new Promise(resolve => setTimeout(resolve, 1500));

      toast({
        title: locale === 'ar' ? 'تم الإرسال!' : 'Sent!',
        description: locale === 'ar'
          ? 'تم إرسال رسالتك بنجاح! سنتواصل معك قريباً.'
          : 'Your message has been sent successfully! We\'ll get back to you soon.',
        variant: 'success',
      });

      setFormData({ name: '', email: '', subject: '', message: '' });
      setSubmitted(true);
    } catch (error) {
      toast({
        title: locale === 'ar' ? 'خطأ' : 'Error',
        description: locale === 'ar' ? 'فشل في الإرسال. يرجى المحاولة مرة أخرى أو مراسلتنا مباشرة.' : 'Failed to send. Please try again or email us directly.',
        variant: 'destructive',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background px-4">
        <Card className="w-full max-w-md text-center">
          <CardContent className="py-12 px-6">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-foreground mb-2">
              {locale === 'ar' ? 'تم إرسال رسالتك!' : 'Message Sent!'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {locale === 'ar'
                ? 'شكراً لتواصلك معنا. سنتواصل معك في أقرب وقت ممكن.'
                : 'Thank you for reaching out. We\'ll get back to you as soon as possible.'
              }
            </p>
            <Button onClick={() => setSubmitted(false)} variant="outline">
              {locale === 'ar' ? 'إرسال رسالة أخرى' : 'Send Another Message'}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Page Header */}
      <section className="bg-gradient-to-b from-navy-900/95 via-navy-800/90 to-navy-900 pt-28 pb-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            {t('تواصل معنا', 'Contact Us')}
          </h1>
          <p className="text-lg text-navy-200/80 max-w-2xl mx-auto">
            {t('نرحب بآرائكم واقتراحاتكم واستفساراتكم', 'We welcome your feedback, suggestions, and inquiries')}
          </p>
        </div>
      </section>

      {/* Contact Info & Form */}
      <section className="section bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Contact Info */}
            <div className="lg:col-span-1 space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Mail className="h-5 w-5 text-primary" />
                    {t('البريد الإلكتروني', 'Email')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <a href={`mailto:${DEFAULT_SEO.contact_email}`} className="text-primary hover:underline">
                    {DEFAULT_SEO.contact_email}
                  </a>
                  <p className="text-sm text-muted-foreground mt-2">
                    {t('وقت الرد: عادة خلال 24-48 ساعة', 'Response time: Usually within 24-48 hours')}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5 text-primary" />
                    {t('العنوان', 'Address')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-foreground">
                    {locale === 'ar' ? DEFAULT_SEO.contact_address_ar : DEFAULT_SEO.contact_address_en}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-primary" />
                    {t('ساعات العمل', 'Business Hours')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('الأحد - الخميس', 'Sunday - Thursday')}</span>
                      <span>{t('9:00 ص - 6:00 م', '9:00 AM - 6:00 PM')}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">{t('الجمعة - السبت', 'Friday - Saturday')}</span>
                      <span>{t('مغلق', 'Closed')}</span>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    {t('التوقيت: ت.غ+3 (الرياض/القاهرة)', 'Timezone: GMT+3 (Riyadh/Cairo)')}
                  </p>
                </CardContent>
              </Card>

              <Card className="bg-navy-900 text-white border-navy-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Send className="h-5 w-5 text-youtube-400" />
                    {t('روابط سريعة', 'Quick Links')}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <a href={`/${locale}/faq`} className="block text-navy-200 hover:text-white transition-colors">
                      {t('الأسئلة الشائعة', 'FAQ')}
                    </a>
                    <a href={`/${locale}/add-channel`} className="block text-navy-200 hover:text-white transition-colors">
                      {t('أضف قناتك', 'Add Channel')}
                    </a>
                    <a href={`/${locale}/channels`} className="block text-navy-200 hover:text-white transition-colors">
                      {t('استكشف القنوات', 'Explore Channels')}
                    </a>
                    <a href={`/${locale}/about`} className="block text-navy-200 hover:text-white transition-colors">
                      {t('عن المنصة', 'About Us')}
                    </a>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Contact Form */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>{t('أرسل لنا رسالة', 'Send Us a Message')}</CardTitle>
                  <CardDescription>
                    {t('سواء كان لديك استفسار، اقتراح، أو تريد الإبلاغ عن مشكلة', 'Whether you have an inquiry, suggestion, or want to report an issue')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1.5">
                          {t('الاسم', 'Name')} <span className="text-destructive">*</span>
                        </label>
                        <Input
                          id="name"
                          name="name"
                          value={formData.name}
                          onChange={handleChange}
                          placeholder={t('اسمك', 'Your name')}
                          error={errors.name}
                          disabled={submitting}
                          autoComplete="name"
                        />
                      </div>
                      <div>
                        <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1.5">
                          {t('البريد الإلكتروني', 'Email')} <span className="text-destructive">*</span>
                        </label>
                        <Input
                          id="email"
                          name="email"
                          type="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder={t('بريدك الإلكتروني', 'Your email')}
                          error={errors.email}
                          disabled={submitting}
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-foreground mb-1.5">
                        {t('الموضوع', 'Subject')} <span className="text-destructive">*</span>
                      </label>
                      <Input
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        placeholder={t('موضوع الرسالة', 'Message subject')}
                        error={errors.subject}
                        disabled={submitting}
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-foreground mb-1.5">
                        {t('الرسالة', 'Message')} <span className="text-destructive">*</span>
                      </label>
                      <Textarea
                        id="message"
                        name="message"
                        value={formData.message}
                        onChange={handleChange}
                        placeholder={t('اكتب رسالتك هنا...', 'Write your message here...')}
                        error={errors.message}
                        disabled={submitting}
                        rows={6}
                      />
                    </div>

                    <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 className="h-5 w-5 animate-spin mr-2" />
                          {t('جاري الإرسال...', 'Sending...')}
                        </>
                      ) : (
                        <>
                          <Send className="h-5 w-5 mr-2" />
                          {t('إرسال الرسالة', 'Send Message')}
                        </>
                      )}
                    </Button>

                    <p className="text-center text-sm text-muted-foreground">
                      {t('بإرسال هذا النموذج، أنت توافق على', 'By submitting this form, you agree to our')}
                      <a href={`/${locale}/privacy`} className="text-primary hover:underline ml-1">{t('سياسة الخصوصية', 'Privacy Policy')}</a>
                    </p>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="section bg-navy-900 text-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-white mb-4">
            {t('لم تجد ما تبحث عنه؟', 'Didn\'t Find What You\'re Looking For?')}
          </h2>
          <p className="text-navy-200 mb-6 max-w-2xl mx-auto">
            {t('تحقق من الأسئلة الشائعة للحصول على إجابات فورية', 'Check our FAQ for instant answers')}
          </p>
          <a href={`/${locale}/faq`}>
            <Button size="lg" variant="outline" className="bg-transparent border-white/20 text-white hover:bg-white/10">
              {t('الأسئلة الشائعة', 'FAQ')}
            </Button>
          </a>
        </div>
      </section>
    </div>
  );
}