'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WalletManager, WalletState } from '@/lib/wallet';
import { getReadContract, formatAddress } from '@/lib/contract';

export default function ProtectedPage() {
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';

  useEffect(() => {
    const initWallet = async () => {
      const manager = WalletManager.getInstance();
      const connected = await manager.getConnectedWallet();
      if (connected) {
        setWallet(connected);
        await checkAccess(connected);
      } else {
        setLoading(false);
      }
    };
    initWallet();
  }, []);

  const checkAccess = async (walletState: WalletState) => {
    if (!contractAddress) {
      setError('Contract address not configured');
      setLoading(false);
      return;
    }

    try {
      const contract = getReadContract(contractAddress);
      // AGE_VERIFIED = 0
      const access = await contract.hasValidRight(walletState.address, 0);
      setHasAccess(access);
    } catch (err) {
      console.error('Error checking access:', err);
      setError(err instanceof Error ? err.message : 'Failed to verify access');
    } finally {
      setLoading(false);
    }
  };

  if (!wallet) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Protected Content</h1>
            <p className="text-slate-400 mb-8">
              Connect your wallet to verify your digital rights and access protected content.
            </p>
            <Link href="/">
              <Button className="bg-blue-600 hover:bg-blue-700">Back to Home</Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Protected Content</h1>
            <p className="text-slate-400">Age-restricted access area</p>
          </div>
          <Link href="/">
            <Button variant="outline" className="border-slate-600 text-slate-300 bg-transparent">
              Back to Home
            </Button>
          </Link>
        </div>

        {/* Wallet Info */}
        <Card className="mb-6 bg-slate-800 border-slate-700">
          <CardContent className="pt-6">
            <p className="text-slate-300">
              <span className="text-slate-400">Connected Wallet:</span>{' '}
              <span className="font-mono font-semibold text-white">{formatAddress(wallet.address!)}</span>
            </p>
          </CardContent>
        </Card>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-900 border border-red-700 rounded-lg text-red-100">
            {error}
          </div>
        )}

        {/* Content */}
        {loading ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-12 text-center pb-12">
              <p className="text-slate-400">Verifying your age verification right...</p>
            </CardContent>
          </Card>
        ) : hasAccess ? (
          <>
            {/* Access Granted */}
            <Card className="mb-6 bg-gradient-to-r from-green-900 to-green-800 border-green-700">
              <CardHeader>
                <CardTitle className="text-green-100">✓ Access Granted</CardTitle>
                <CardDescription className="text-green-200">
                  Your AGE_VERIFIED right is valid and active
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Protected Content */}
            <div className="grid md:grid-cols-2 gap-6 mb-6">
              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Exclusive Article</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-slate-300">
                  <p>
                    This is protected content that requires age verification. By holding a valid
                    AGE_VERIFIED digital right, you have proven your age on-chain without
                    revealing any personal information.
                  </p>
                  <p>
                    The DRNP system verifies your rights directly from your wallet. No personal
                    data is stored, transferred, or exposed. Your privacy is protected by design.
                  </p>
                  <button className="text-blue-400 hover:text-blue-300 font-semibold mt-4">
                    Read Full Article →
                  </button>
                </CardContent>
              </Card>

              <Card className="bg-slate-800 border-slate-700">
                <CardHeader>
                  <CardTitle className="text-white">Premium Feature</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-slate-300">
                  <p>
                    With your verified age right, you now have access to premium features and
                    age-restricted content.
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li>✓ Access to age-restricted content</li>
                    <li>✓ Premium features unlocked</li>
                    <li>✓ Full privacy maintained</li>
                    <li>✓ On-chain verification</li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            {/* Info Card */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Your Rights</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-slate-700 rounded-lg p-4">
                  <p className="text-slate-400 text-sm mb-1">AGE_VERIFIED Status</p>
                  <p className="text-green-400 font-semibold">✓ Active</p>
                </div>
                <p className="text-slate-300 text-sm">
                  Your AGE_VERIFIED right is a non-transferable Soulbound NFT issued by a trusted
                  authority. This right grants you access to age-restricted content while
                  maintaining your privacy.
                </p>
              </CardContent>
            </Card>
          </>
        ) : (
          <>
            {/* Access Denied */}
            <Card className="mb-6 bg-gradient-to-r from-red-900 to-red-800 border-red-700">
              <CardHeader>
                <CardTitle className="text-red-100">✗ Access Denied</CardTitle>
                <CardDescription className="text-red-200">
                  You do not have a valid AGE_VERIFIED right
                </CardDescription>
              </CardHeader>
            </Card>

            {/* Information */}
            <Card className="bg-slate-800 border-slate-700 mb-6">
              <CardHeader>
                <CardTitle className="text-white">How to Get Access</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-slate-300">
                <p>
                  To access this protected content, you need a valid AGE_VERIFIED digital right
                  in your wallet.
                </p>
                <ol className="space-y-3 list-decimal list-inside">
                  <li>Contact a trusted issuer who can verify your age</li>
                  <li>
                    They will mint an AGE_VERIFIED Soulbound NFT to your wallet address
                  </li>
                  <li>Your age proof is now stored on-chain without any personal data</li>
                  <li>Come back to this page and refresh to gain access</li>
                </ol>
              </CardContent>
            </Card>

            {/* Benefits Card */}
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Why DRNP?</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="text-white font-semibold">Privacy First</h4>
                    <p className="text-slate-300 text-sm">
                      No personal information is collected or stored. Only your wallet address is
                      used.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-white font-semibold">On-Chain Verification</h4>
                    <p className="text-slate-300 text-sm">
                      All verification happens directly on the blockchain, immutable and transparent.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-white font-semibold">Non-Transferable</h4>
                    <p className="text-slate-300 text-sm">
                      Soulbound NFTs cannot be transferred, sold, or traded to others.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <h4 className="text-white font-semibold">Instant Revocation</h4>
                    <p className="text-slate-300 text-sm">
                      Issuers can instantly revoke rights if needed, immediately revoking access.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </main>
  );
}
