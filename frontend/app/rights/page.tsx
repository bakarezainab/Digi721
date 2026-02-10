'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { WalletManager, WalletState } from '@/lib/wallet';
import { getReadContract, RIGHT_TYPE_LABELS, formatAddress } from '@/lib/contract';

interface Right {
  tokenId: string;
  rightType: number;
  issuer: string;
  revoked: boolean;
  issuedAt: number;
}

export default function RightsDashboard() {
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [rights, setRights] = useState<Right[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';

  useEffect(() => {
    const initWallet = async () => {
      const manager = WalletManager.getInstance();
      const connected = await manager.getConnectedWallet();
      if (connected) {
        setWallet(connected);
        await loadUserRights(connected);
      } else {
        setLoading(false);
      }
    };
    initWallet();
  }, []);

  const loadUserRights = async (walletState: WalletState) => {
    if (!contractAddress) {
      setError('Contract address not configured');
      setLoading(false);
      return;
    }

    try {
      const contract = getReadContract(contractAddress);
      const tokenIds = await contract.getUserTokens(walletState.address);

      const rightsData: Right[] = [];
      for (const tokenId of tokenIds) {
        const [rightType, issuer, revoked, issuedAt] = await contract.getRightDetails(
          tokenId
        );
        rightsData.push({
          tokenId: tokenId.toString(),
          rightType: rightType,
          issuer: issuer,
          revoked: revoked,
          issuedAt: issuedAt.toNumber(),
        });
      }

      setRights(rightsData);
    } catch (err) {
      console.error('Error loading rights:', err);
      setError(err instanceof Error ? err.message : 'Failed to load rights');
    } finally {
      setLoading(false);
    }
  };

  if (!wallet) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Your Digital Rights</h1>
            <p className="text-slate-400 mb-8">Please connect your wallet to view your rights.</p>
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
            <h1 className="text-3xl font-bold text-white mb-2">Your Digital Rights</h1>
            <p className="text-slate-400">View and manage your owned rights</p>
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

        {/* Rights Grid */}
        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-400">Loading your rights...</p>
          </div>
        ) : rights.length === 0 ? (
          <Card className="bg-slate-800 border-slate-700">
            <CardContent className="pt-12 text-center pb-12">
              <p className="text-slate-400 mb-4">You don't have any digital rights yet.</p>
              <p className="text-slate-500 text-sm">
                An issuer needs to mint rights for you. Contact your platform administrator for
                more details.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
            {rights.map((right) => (
              <Card
                key={right.tokenId}
                className={`${
                  right.revoked ? 'bg-slate-700 border-red-700' : 'bg-slate-800 border-slate-700'
                }`}
              >
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className={right.revoked ? 'text-red-400' : 'text-white'}>
                        {RIGHT_TYPE_LABELS[right.rightType as 0 | 1]}
                      </CardTitle>
                      <CardDescription className="text-slate-400">
                        Token ID: {right.tokenId}
                      </CardDescription>
                    </div>
                    <div className="text-right">
                      {right.revoked ? (
                        <span className="inline-block bg-red-900 text-red-100 text-xs font-semibold px-3 py-1 rounded">
                          Revoked
                        </span>
                      ) : (
                        <span className="inline-block bg-green-900 text-green-100 text-xs font-semibold px-3 py-1 rounded">
                          Active
                        </span>
                      )}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-slate-400 text-sm">Issuer</p>
                    <p className="text-white font-mono text-sm">{formatAddress(right.issuer)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Issued At</p>
                    <p className="text-white">
                      {new Date(right.issuedAt * 1000).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  {!right.revoked && (
                    <div className="pt-2 border-t border-slate-700">
                      <p className="text-green-400 text-sm font-semibold">✓ Valid and Active</p>
                    </div>
                  )}
                  {right.revoked && (
                    <div className="pt-2 border-t border-slate-600">
                      <p className="text-red-400 text-sm font-semibold">✗ Revoked by Issuer</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Summary Card */}
        <Card className="bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Rights Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-slate-700 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Total Rights</p>
                <p className="text-white text-2xl font-bold mt-2">{rights.length}</p>
              </div>
              <div className="bg-slate-700 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Active Rights</p>
                <p className="text-green-400 text-2xl font-bold mt-2">
                  {rights.filter((r) => !r.revoked).length}
                </p>
              </div>
              <div className="bg-slate-700 rounded-lg p-4">
                <p className="text-slate-400 text-sm">Revoked Rights</p>
                <p className="text-red-400 text-2xl font-bold mt-2">
                  {rights.filter((r) => r.revoked).length}
                </p>
              </div>
            </div>

            <p className="text-slate-300 text-sm mt-6">
              These digital rights are non-transferable Soulbound NFTs. They cannot be sold,
              traded, or transferred to other addresses. Only the original issuer can revoke them.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
