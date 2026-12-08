import { useEffect } from 'react';

interface SEOProps {
  title?: string;
  description?: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  author?: string;
  section?: string;
  tags?: string[];
}

export function SEO({
  title = 'Live Dashboards - Curated Tech / Research Digest',
  description = 'Auto-updated curated tech and research digest with latest AI, research papers, open-source releases, and benchmarks.',
  image = '/bot-dashboards/favicon.svg',
  url = 'https://limzhenzhuo.github.io/bot-dashboards/',
  type = 'website',
  publishedTime,
  modifiedTime,
  author = 'Live Dashboard Bot',
  section = 'Technology',
  tags = ['tech', 'research', 'AI', 'open-source', 'programming'],
}: SEOProps) {

  useEffect(() => {
    // Update document title
    document.title = title;

    // Update or create meta tags
    const updateMetaTag = (name: string, content: string, property = false) => {
      const selector = property ? `meta[property="${name}"]` : `meta[name="${name}"]`;
      let meta = document.querySelector(selector) as HTMLMetaElement;
      if (!meta) {
        meta = document.createElement('meta');
        if (property) {
          meta.setAttribute('property', name);
        } else {
          meta.setAttribute('name', name);
        }
        document.head.appendChild(meta);
      }
      meta.setAttribute('content', content);
    };

    // Basic meta tags
    updateMetaTag('description', description);
    updateMetaTag('theme-color', '#0ea5e9');
    updateMetaTag('author', author);
    updateMetaTag('robots', 'index, follow');

    // Open Graph tags
    updateMetaTag('og:title', title, true);
    updateMetaTag('og:description', description, true);
    updateMetaTag('og:type', type, true);
    updateMetaTag('og:url', url, true);
    updateMetaTag('og:image', image, true);
    updateMetaTag('og:site_name', 'Live Dashboards', true);

    // Twitter Card tags
    updateMetaTag('twitter:card', 'summary_large_image');
    updateMetaTag('twitter:title', title);
    updateMetaTag('twitter:description', description);
    updateMetaTag('twitter:image', image);
    updateMetaTag('twitter:creator', '@limzhenzhuo');

    // Article-specific tags
    if (type === 'article' && publishedTime) {
      updateMetaTag('article:published_time', publishedTime, true);
      updateMetaTag('article:modified_time', modifiedTime || publishedTime, true);
      updateMetaTag('article:author', author, true);
      updateMetaTag('article:section', section, true);
      tags.forEach(tag => {
        updateMetaTag('article:tag', tag, true);
      });
    }

    // JSON-LD structured data
    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': type === 'article' ? 'NewsArticle' : 'WebSite',
      name: 'Live Dashboards',
      url: 'https://limzhenzhuo.github.io/bot-dashboards/',
      description: description,
      publisher: {
        '@type': 'Organization',
        name: 'Live Dashboards',
        logo: {
          '@type': 'ImageObject',
          url: 'https://limzhenzhuo.github.io/bot-dashboards/favicon.svg',
        },
      },
      ...(type === 'article' && {
        headline: title,
        datePublished: publishedTime,
        dateModified: modifiedTime || publishedTime,
        author: {
          '@type': 'Person',
          name: author,
        },
        articleSection: section,
        keywords: tags.join(', '),
      }),
    };

    // Update or create JSON-LD script
    let jsonLdScript = document.querySelector('script[type="application/ld+json"]') as HTMLScriptElement;
    if (!jsonLdScript) {
      jsonLdScript = document.createElement('script');
      jsonLdScript.type = 'application/ld+json';
      document.head.appendChild(jsonLdScript);
    }
    jsonLdScript.textContent = JSON.stringify(jsonLd);

    // Canonical URL
    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = url;

  }, [title, description, image, url, type, publishedTime, modifiedTime, author, section, tags]);

  return null; // This component doesn't render anything visible
}