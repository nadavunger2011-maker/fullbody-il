import { Link } from 'react-router-dom';
import { COUPON_PATH, COUPON_NAV_LABEL, COUPON_LINK_BEFORE, COUPON_LINK_AFTER } from '@/lib/iherbCoupon';

/** One-sentence internal link to the coupon page, shown next to the deal box. */
export default function CouponPageLink({ className = '' }: { className?: string }) {
  return (
    <p data-coupon-link className={`not-prose text-sm text-muted-foreground ${className}`}>
      {COUPON_LINK_BEFORE}<Link to={COUPON_PATH} className="font-bold text-primary underline">{COUPON_NAV_LABEL}</Link>{COUPON_LINK_AFTER}
    </p>
  );
}
