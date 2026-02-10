'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WalletManager, WalletState } from '@/lib/wallet';
import { formatAddress } from '@/lib/contract';

export default function Home() {
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkWallet = async () => {
      const manager = WalletManager.getInstance();
      const connected = await manager.getConnectedWallet();
      if (connected) {
        setWallet(connected);
      }
    };
    checkWallet();
  }, []);

  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    try {
      const manager = WalletManager.getInstance();
      await manager.switchToSepolia();
      const connected = await manager.connectWallet();
      setWallet(connected);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect wallet');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Digital Rights NFT Protocol
            </h1>
            <p className="text-slate-400">Privacy-first digital rights management</p>
          </div>
          <div className="text-right">
            {wallet ? (
              <div className="bg-slate-700 rounded-lg p-4">
                <p className="text-sm text-slate-400 mb-1">Connected Wallet</p>
                <p className="text-white font-mono font-semibold">{formatAddress(wallet.address!)}</p>
              </div>
            ) : (
              <Button
                onClick={handleConnect}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700"
              >
                {loading ? 'Connecting...' : 'Connect Wallet'}
              </Button>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-900 border border-red-700 rounded-lg text-red-100">
            {error}
          </div>
        )}

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Issue Rights</CardTitle>
              <CardDescription className="text-slate-400">
                Manage and issue digital rights to users
              </CardDescription>
            </CardHeader>
            <CardContent className="text-slate-300 mb-4">
              As an issuer, mint Soulbound NFTs representing digital rights without storing
              personal data.
            </CardContent>
            <div className="px-6 pb-6">
              {wallet ? (
                <Link href="/issuer" className="block">
                  <Button variant="outline" className="w-full border-blue-600 text-blue-400 hover:bg-blue-600 hover:text-white bg-transparent">
                    Issuer Dashboard
                  </Button>
                </Link>
              ) : (
                <Button
                  onClick={handleConnect}
                  disabled={loading}
                  variant="outline"
                  className="w-full border-slate-600 text-slate-400 bg-transparent"
                >
                  Connect to Continue
                </Button>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">View Your Rights</CardTitle>
              <CardDescription className="text-slate-400">
                See all your digital rights and their status
              </CardDescription>
            </CardHeader>
            <CardContent className="text-slate-300 mb-4">
              Check which digital rights you own, who issued them, and their current validity
              status.
            </CardContent>
            <div className="px-6 pb-6">
              {wallet ? (
                <Link href="/rights" className="block">
                  <Button variant="outline" className="w-full border-green-600 text-green-400 hover:bg-green-600 hover:text-white bg-transparent">
                    Rights Dashboard
                  </Button>
                </Link>
              ) : (
                <Button
                  onClick={handleConnect}
                  disabled={loading}
                  variant="outline"
                  className="w-full border-slate-600 text-slate-400 bg-transparent"
                >
                  Connect to Continue
                </Button>
              )}
            </div>
          </Card>

          <Card className="bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Protected Content</CardTitle>
              <CardDescription className="text-slate-400">
                Access age-restricted content
              </CardDescription>
            </CardHeader>
            <CardContent className="text-slate-300 mb-4">
              Verify your age with your AGE_VERIFIED right to access protected content seamlessly.
            </CardContent>
            <div className="px-6 pb-6">
              {wallet ? (
                <Link href="/protected" className="block">
                  <Button variant="outline" className="w-full border-purple-600 text-purple-400 hover:bg-purple-600 hover:text-white bg-transparent">
                    Protected Page
                  </Button>
                </Link>
              ) : (
                <Button
                  onClick={handleConnect}
                  disabled={loading}
                  variant="outline"
                  className="w-full border-slate-600 text-slate-400 bg-transparent"
                >
                  Connect to Continue
                </Button>
              )}
            </div>
          </Card>
        </div>

        {/* Info Section */}
        <Card className="bg-slate-800 border-slate-700 mb-12">
          <CardHeader>
            <CardTitle className="text-white">About DRNP</CardTitle>
          </CardHeader>
          <CardContent className="text-slate-300 space-y-4">
            <p>
              The Digital Rights NFT Protocol (DRNP) is a privacy-first system for managing
              digital rights using Soulbound NFTs on Ethereum (Sepolia testnet).
            </p>
            <p>
              Unlike traditional systems, DRNP stores no personal data. Rights are linked only to
              wallet addresses and verified on-chain through smart contracts.
            </p>
            <div className="grid md:grid-cols-2 gap-4 mt-6 pt-4 border-t border-slate-700">
              <div>
                <h4 className="font-semibold text-white mb-2">Key Features</h4>
                <ul className="space-y-1 text-sm">
                  <li>• Non-transferable (Soulbound) NFTs</li>
                  <li>• Privacy-preserving design</li>
                  <li>• On-chain verification</li>
                  <li>• No personal data storage</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-white mb-2">Supported Rights</h4>
                <ul className="space-y-1 text-sm">
                  <li>• AGE_VERIFIED</li>
                  <li>• CONSENT_GRANTED</li>
                  <li>More coming soon...</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Environment Setup Notice */}
        <div className="bg-slate-700 border border-slate-600 rounded-lg p-4 text-sm text-slate-300">
          <p className="font-semibold text-white mb-2">Configuration Required</p>
          <p>
            Set <code className="bg-slate-900 px-2 py-1 rounded text-slate-100">NEXT_PUBLIC_CONTRACT_ADDRESS</code> and{' '}
            <code className="bg-slate-900 px-2 py-1 rounded text-slate-100">NEXT_PUBLIC_RPC_URL</code> in your
            environment variables.
          </p>
        </div>
      </div>
    </main>
  );
}
