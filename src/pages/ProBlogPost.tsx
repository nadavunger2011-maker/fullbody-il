import { blogShopProductUrl } from '@/lib/shopLinks';
import { useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Calendar, Clock, ArrowRight, Tag } from 'lucide-react';
import { proBlogCategories } from '@/data/proBlogPosts';
import { useBlogPostBySlug, useBlogRedirect, useAllBlogPosts } from '@/hooks/useBlogPosts';
import { BLOG_DUPLICATE_REDIRECTS, isIndexedSlug, indexRank } from '@/lib/blogIndex';
import { BUSINESS, TRANSPARENCY_DISCLOSURE } from '@/lib/business';
import { getProductByHandle, HerbalifeProduct } from '@/data/herbalifeProducts';
import ProFooter from '@/components/ProFooter';
import { Skeleton } from '@/components/ui/skeleton';
import { normalizeBlogContent, splitContentByH2, appendDisclaimer, sanitizeClaimText, isProductRelevantArticle, isProteinArticle } from '@/lib/blogContent';
import ContentHeader from '@/components/ContentHeader';
import DessertBookBanner from '@/components/DessertBookBanner';
import { HOME_STRENGTH_SLUG, HOME_STRENGTH_SEO_TITLE, HOME_STRENGTH_IMAGE_ALT } from '@/data/homeStrengthSeo';
import TelegramChannelCta from '@/components/TelegramChannelCta';
import TelegramStickyBar from '@/components/TelegramStickyBar';
import IherbDealBox from '@/components/IherbDealBox';
import CouponPageLink from '@/components/CouponPageLink';
import { COUPON_LINK_GUIDES } from '@/lib/iherbCoupon';
import HerbalifeWhatsAppCta, { HerbalifeFloatingWhatsApp } from '@/components/HerbalifeWhatsAppCta';
import { hasHerbalifeCta, HERBALIFE_DOUBLE_CTA_SLUGS, splitHerbalifeFirstSection } from '@/lib/herbalifeWhatsApp';
import SupplementGuideLinks from '@/components/SupplementGuideLinks';
import { relatedSupplementSlugs, relatedHerbalifeSlugs, HERBALIFE_GUIDES_TITLE } from '@/lib/supplementGuideLinks';

export default function ProBlogPost() {
  const { slug } = useParams();
  const duplicateOf = slug ? BLOG_DUPLICATE_REDIRECTS[slug] : undefined;
  useEffect(() => {
    if (duplicateOf) window.location.replace(`/blog/${duplicateOf}`);
  }, [duplicateOf]);
  if (duplicateOf) {
    return (
      <Helmet>
        <link rel="canonical" href={`https://fullbody.co.il/blog/${duplicateOf}`} />
        <meta name="robots" content="noindex, follow" />
      </Helmet>
    );
  }
  return <ProBlogPostInner />;
}

function ProBlogPostInner() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { post, isLoading } = useBlogPostBySlug(slug);
  const { posts: allPosts } = useAllBlogPosts();
  const { redirectTo, isLoading: redirectLoading } = useBlogRedirect(slug, !isLoading && !post);

  useEffect(() => {
    if (isLoading || post) return;
    if (redirectTo) {
      window.location.replace(redirectTo === 'blog' ? '/blog' : `/blog/${redirectTo}`);
      return;
    }
    if (!redirectLoading) navigate('/blog', { replace: true });
  }, [post, isLoading, redirectTo, redirectLoading, navigate]);

  if (isLoading || redirectLoading) return <div className="min-h-screen bg-background flex items-center justify-center"><Skeleton className="w-32 h-8" /></div>;
  if (!post) return null;

  const approvedGuide = post.id.startsWith('guide-');
  const normalizedContent = approvedGuide ? post.content : normalizeBlogContent(post.content);
  const contentChunks = splitContentByH2(normalizedContent);
  const herbalifeContact = hasHerbalifeCta(post.slug);
  const doubleContact = HERBALIFE_DOUBLE_CTA_SLUGS.includes(post.slug);
  const [firstSection, remainingSections] = splitHerbalifeFirstSection(normalizedContent);
  const dealBoxGuide = approvedGuide && !herbalifeContact;
  const articleImage = post.image || '/placeholder.svg';
  const absImage = articleImage.startsWith('/') ? `https://fullbody.co.il${articleImage}` : articleImage;
  const homeStrength = post.slug === HOME_STRENGTH_SLUG;
  const magnesiumGuide = approvedGuide && (post.slug.startsWith('magnesium-') || post.slug === 'best-magnesium-iherb');
  const editorialOnlyGuide = magnesiumGuide || ['protein-bars-guide', 'pre-workout-guide', 'multivitamin-for-athletes', 'bcaa-guide', 'fat-burner-guide', 'omega-3-for-athletes'].includes(post.slug);
  const seoTitle = homeStrength ? HOME_STRENGTH_SEO_TITLE : (post.seoTitle || post.title);
  const shareImage = homeStrength ? articleImage.replace(/([?&])w=\d+/, '$1w=1200').replace(/([?&])h=\d+/, '$1h=630') : absImage;
  const category = proBlogCategories.find(c => c.id === post.categoryId);
  const showProducts = isProductRelevantArticle(post.title, post.slug);
  const relatedProducts = showProducts ? getRelatedProducts(post.relatedProductHandles, 2) : [];
  const proteinArticle = isProteinArticle(post.title, post.slug);
  const indexed = isIndexedSlug(post.slug);
  const relatedArticles = indexed
    ? allPosts
        .filter(p => p.slug !== post.slug && isIndexedSlug(p.slug) && p.categoryId === post.categoryId)
        .sort((a, b) => indexRank(a.slug) - indexRank(b.slug))
        .slice(0, 3)
    : [];
  const modified = ((post as { updatedAt?: string }).updatedAt || post.date).slice(0, 10);

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: sanitizeClaimText(post.title),
    description: sanitizeClaimText(post.metaDescription),
    image: articleImage,
    datePublished: post.date,
    dateModified: modified,
    author: { '@type': 'Person', name: BUSINESS.owner, url: 'https://fullbody.co.il/about' },
    publisher: { '@type': 'Organization', name: 'FullBody', url: 'https://fullbody.co.il', logo: { '@type': 'ImageObject', url: 'https://fullbody.co.il/favicon.png' } },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `https://fullbody.co.il/blog/${post.slug}` },
  };

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: post.faq.map(f => ({
      '@type': 'Question',
       name: sanitizeClaimText(f.question),
       acceptedAnswer: { '@type': 'Answer', text: approvedGuide ? f.answer : sanitizeClaimText(f.answer) },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ראשי', item: 'https://fullbody.co.il/' },
      { '@type': 'ListItem', position: 2, name: 'בלוג', item: 'https://fullbody.co.il/blog' },
      { '@type': 'ListItem', position: 3, name: post.title, item: `https://fullbody.co.il/blog/${post.slug}` },
    ],
  };

  const videoSchema = post.video ? {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    ...post.video,
  } : null;

  return (
    <div dir="rtl" className="font-sans text-foreground bg-background min-h-screen">
      <Helmet>
         <title>{sanitizeClaimText(seoTitle)} | FullBody</title>
         <meta name="description" content={sanitizeClaimText(post.metaDescription)} />
        <link rel="canonical" href={`https://fullbody.co.il/blog/${post.slug}`} />
        {!indexed && <meta name="robots" content="noindex, follow" />}
         <meta property="og:title" content={sanitizeClaimText(seoTitle)} />
         <meta property="og:description" content={sanitizeClaimText(post.metaDescription)} />
        <meta property="og:image" content={shareImage} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`https://fullbody.co.il/blog/${post.slug}`} />
        <meta property="og:locale" content="he_IL" />
        <meta property="article:published_time" content={post.date} />
        <meta name="twitter:card" content="summary_large_image" />
         <meta name="twitter:title" content={sanitizeClaimText(seoTitle)} />
         <meta name="twitter:description" content={sanitizeClaimText(post.metaDescription)} />
        <meta name="twitter:image" content={shareImage} />
        <script type="application/ld+json">{JSON.stringify(articleSchema)}</script>
        {post.faq.length > 0 && <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>}
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        {videoSchema && <script type="application/ld+json">{JSON.stringify(videoSchema)}</script>}
      </Helmet>

      <ContentHeader />


      <div className="bg-secondary border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-[hsl(142,70%,35%)]">ראשי</Link>
            <ArrowRight className="w-4 h-4" />
            <Link to="/blog" className="hover:text-[hsl(142,70%,35%)]">בלוג</Link>
            <ArrowRight className="w-4 h-4" />
            <span className="text-foreground font-medium truncate max-w-[200px]">{post.title}</span>
          </div>
        </div>
      </div>

      <section className="relative">
        <div className="aspect-[21/9] max-h-[400px] overflow-hidden">
          <img
            src={articleImage}
            alt={homeStrength ? HOME_STRENGTH_IMAGE_ALT : post.title}
            className="w-full h-full object-cover"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = '/placeholder.svg';
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/80 to-transparent" />
        </div>
        <div className="container mx-auto px-4">
          <div className="relative -mt-32 bg-card rounded-t-2xl p-6 sm:p-10 max-w-4xl mx-auto">
            <div className="flex flex-wrap items-center gap-4 mb-4">
              <span className="bg-[hsl(142,70%,35%)] text-white text-sm font-bold px-4 py-1.5 rounded-full flex items-center gap-2">
                <Tag className="w-4 h-4" />{category?.name}
              </span>
              <span className="flex items-center gap-1 text-muted-foreground"><Calendar className="w-4 h-4" />{new Date(post.date).toLocaleDateString('he-IL')}</span>
              <span className="flex items-center gap-1 text-muted-foreground"><Clock className="w-4 h-4" />{post.readTime} דקות קריאה</span>
            </div>
             <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-foreground leading-tight">{sanitizeClaimText(post.title)}</h1>
          </div>
        </div>
      </section>

      <article className="pb-16">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto bg-card rounded-b-2xl p-6 sm:p-10 -mt-1">
            <div className={`blog-content prose prose-lg max-w-none text-foreground prose-headings:text-foreground prose-headings:font-bold prose-h1:text-4xl prose-h2:text-2xl prose-h2:mt-10 prose-h2:mb-4 prose-h3:text-xl prose-h3:mt-6 prose-h3:mb-3 prose-p:text-foreground prose-p:leading-relaxed prose-p:mb-4 prose-ul:text-foreground prose-li:my-1 prose-strong:text-foreground [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:mt-10 [&_h2]:mb-4 [&_h3]:text-xl [&_h3]:font-bold [&_h3]:mt-6 [&_h3]:mb-3 [&_p]:mb-4 [&_p]:leading-relaxed [&_a]:text-primary [&_a]:underline [&_ul]:list-disc [&_ul]:ps-6 [&_li]:my-2 [&_table]:w-full [&_table]:text-sm [&_th]:p-3 [&_td]:p-3 [&_th]:bg-secondary [&_td]:border-b [&_td]:border-border [&_caption]:mb-4 [&_strong]:font-bold [&_ol]:list-decimal [&_ol]:ps-6 [&_th]:text-start [&_th]:font-bold [&_table]:my-6`}>
              {dealBoxGuide ? <>
                <div dangerouslySetInnerHTML={{ __html: firstSection }} />
                <IherbDealBox />
                {COUPON_LINK_GUIDES.includes(post.slug) && <CouponPageLink />}
                <div dangerouslySetInnerHTML={{ __html: remainingSections }} />
              </> : doubleContact ? <>
                <div dangerouslySetInnerHTML={{ __html: firstSection }} />
                <HerbalifeWhatsAppCta slug={post.slug} title={post.title} />
                <div dangerouslySetInnerHTML={{ __html: remainingSections }} />
              </> : contentChunks.map((chunk, i) => (
                <div key={i}>
                  <div dangerouslySetInnerHTML={{ __html: chunk }} />
                </div>
              ))}
              {proteinArticle && <p className="not-prose mt-8"><Link to="/protein-calculator" className="inline-flex rounded-md bg-accent px-5 py-3 font-bold text-accent-foreground">חשבו כמה חלבון אתם צריכים</Link></p>}
              {!homeStrength && !editorialOnlyGuide && <DessertBookBanner source={post.slug} />}
              <div dangerouslySetInnerHTML={{ __html: appendDisclaimer('') }} />
              <aside className="mt-8 p-5 rounded-xl border border-border bg-secondary/40" aria-label="על הכותב">
                <p className="font-bold text-foreground mb-1">על הכותב</p>
                <p className="text-sm text-muted-foreground">
                  {BUSINESS.owner}, מפיץ עצמאי מורשה של Herbalife.{' '}
                  <Link to="/about" className="font-bold text-[hsl(142,70%,35%)] hover:underline">עוד עליי</Link>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{TRANSPARENCY_DISCLOSURE}</p>
              </aside>
            </div>
          </div>
        </div>
      </article>

      {!herbalifeContact && <div className="container mx-auto px-4"><TelegramChannelCta /></div>}

      {herbalifeContact && <div className="container mx-auto max-w-4xl px-4"><HerbalifeWhatsAppCta slug={post.slug} title={post.title} /></div>}

      {post.faq.length > 0 && !homeStrength && (
        <section className="py-12 bg-secondary/30">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-black text-foreground mb-6 text-center">שאלות ותשובות</h2>
              <div className="space-y-3">
                {post.faq.map((item, i) => (
                  <details key={i} className="bg-card border border-border rounded-xl group">
                    <summary className="px-6 py-4 cursor-pointer font-bold text-foreground flex items-center justify-between list-none">
                       {sanitizeClaimText(item.question)}
                      <ChevronIcon />
                    </summary>
                     {approvedGuide
                       ? <div className="px-6 pb-4 text-muted-foreground [&_a]:text-primary [&_a]:underline" dangerouslySetInnerHTML={{ __html: item.answer }} />
                       : <div className="px-6 pb-4 text-muted-foreground">{sanitizeClaimText(item.answer)}</div>}
                  </details>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {relatedProducts.length > 0 && (
        <section className="py-12 bg-background">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-black text-foreground mb-3 text-center">אם אתם מחפשים שייק / אבקת חלבון – הנה מה שאני מכיר מקרוב</h2>
              <p className="mb-8 text-center text-sm text-muted-foreground">גילוי נאות: אלה מוצרים שנמכרים בחנות שלי. כדאי להשוות גם לחלופות ולבחור לפי הצורך והתקציב.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedProducts.map((product, i) => (
                  <div key={product.sku} className="group bg-card rounded-xl overflow-hidden border border-border hover:shadow-hover transition-all animate-fade-in" style={{ animationDelay: `${i * 0.1}s` }}>
                    <a href={blogShopProductUrl(product.shopifyHandle, post.slug)}>
                      <div className="aspect-square overflow-hidden bg-secondary/20 flex items-center justify-center p-4">
                        <img src={product.image} alt={product.title} className="max-w-[75%] max-h-[75%] object-contain group-hover:scale-105 transition-transform duration-500" loading="lazy" />
                      </div>
                    </a>
                    <div className="p-3">
                      <a href={blogShopProductUrl(product.shopifyHandle, post.slug)}>
                        <h3 className="font-bold text-sm text-foreground mb-1 group-hover:text-[hsl(142,70%,35%)] transition-colors line-clamp-2">{product.title}</h3>
                      </a>
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-black text-lg text-foreground">₪{product.price}</span>
                      </div>
                      <a href={blogShopProductUrl(product.shopifyHandle, post.slug)} className="w-full bg-[hsl(142,70%,35%)] text-white font-bold py-2 text-sm rounded-lg transition-all hover:opacity-90 flex items-center justify-center gap-1">
                        לפרטים בחנות
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {relatedArticles.length > 0 && (
        <section className="py-12 bg-secondary/30" aria-label="מאמרים קשורים">
          <div className="container mx-auto px-4">
            <div className="max-w-4xl mx-auto">
              <h2 className="text-2xl font-black text-foreground mb-6 text-center">מאמרים קשורים</h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedArticles.map(a => (
                  <Link key={a.slug} to={`/blog/${a.slug}`} className="group bg-card rounded-xl overflow-hidden border border-border hover:shadow-hover transition-all">
                    <div className="aspect-[16/9] overflow-hidden"><img src={a.image} alt={a.title} className="w-full h-full object-cover" loading="lazy" /></div>
                    <p className="p-4 font-bold text-sm text-foreground line-clamp-2 group-hover:text-[hsl(142,70%,35%)]">{sanitizeClaimText(a.title)}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <SupplementGuideLinks title="מדריכים קשורים" slugs={relatedSupplementSlugs(post.slug)} />
      <SupplementGuideLinks title={HERBALIFE_GUIDES_TITLE} slugs={relatedHerbalifeSlugs(post.slug)} />

      <section className="py-8">
        <div className="container mx-auto px-4 text-center">
          <Link to="/blog" className="inline-flex items-center gap-2 text-[hsl(142,70%,35%)] font-bold hover:gap-3 transition-all">
            <ArrowRight className="w-5 h-5" />חזרה לכל המאמרים
          </Link>
        </div>
      </section>

      <ProFooter />
      {herbalifeContact && <HerbalifeFloatingWhatsApp slug={post.slug} title={post.title} />}
      {approvedGuide && !herbalifeContact && <TelegramStickyBar />}
    </div>
  );
}

function getRelatedProducts(handles: string[], max = 2): HerbalifeProduct[] {
  const picked: HerbalifeProduct[] = [];
  const seen = new Set<string>();
  const push = (handle?: string) => {
    if (!handle || seen.has(handle)) return;
    const product = getProductByHandle(handle);
    if (!product) return;
    seen.add(handle);
    picked.push(product);
  };
  handles.slice(0, max).forEach(push);
  return picked.slice(0, max);
}

function ChevronIcon() {
  return (
    <svg className="w-5 h-5 text-muted-foreground transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
  );
}
