# LegalDoc - Setup Guide

## Step 1: Create Storage Bucket in Supabase

1. Go to: https://supabase.com/dashboard/project/lpwumwbjlictkjwnpuja/storage/buckets
2. Click "New bucket"
3. Name it: `documents`
4. Make it **PUBLIC** (enable public access)
5. Click Create

## Step 2: Run Database Schema

1. Go to: https://supabase.com/dashboard/project/lpwumwbjlictkjwnpuja/sql
2. Click "New query"
3. Copy the entire content of `supabase-schema.sql` from this directory
4. Paste it into the SQL editor
5. Click "Run"

## Step 3: Deploy to Vercel

Already done! Live at: https://legaldoc-nu.vercel.app

## Step 4: Test Signup

1. Go to https://legaldoc-nu.vercel.app
2. Click "Get Started"
3. Fill in form with test data
4. Submit
5. Should redirect to dashboard

## Step 5: Test Upload

1. Navigate to /dashboard
2. Click upload area
3. Select a PDF or image
4. Watch extraction happen

## Environment Variables Already Set

✅ NEXT_PUBLIC_SUPABASE_URL
✅ NEXT_PUBLIC_SUPABASE_ANON_KEY  
✅ SUPABASE_SERVICE_ROLE_KEY
✅ ANTHROPIC_API_KEY (set in Vercel)

## Revenue Path

- Starter: $49/month (5 docs) - target 200 customers = $9,800/mo
- Professional: $199/month (100 docs) - target 50 customers = $9,950/mo
- Enterprise: $499/month (unlimited) - target 20 customers = $9,980/mo

**Target: 50-100 customers across all tiers = $10-15K MRR**

## Next Steps (after manual setup)

1. Create Stripe account + pricing
2. Implement checkout flow
3. Test end-to-end payment flow
4. Launch landing page ad campaign
5. Cold email lawyers
