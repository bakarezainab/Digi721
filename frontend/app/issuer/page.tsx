'use client';

import React from "react"

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { WalletManager, WalletState } from '@/lib/wallet';
import { getWriteContract, getReadContract, RIGHT_TYPE_LABELS, formatAddress } from '@/lib/contract';
import { ethers } from 'ethers';

interface IssuedRight {
  tokenId: string;
  user: string;
  rightType: number;
  issuer: string;
  revoked: boolean;
  issuedAt: number;
}

export default function IssuerDashboard() {
  const [wallet, setWallet] = useState<WalletState | null>(null);
  const [isIssuer, setIsIssuer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Form state
  const [userAddress, setUserAddress] = useState('');
  const [rightType, setRightType] = useState('0');

  // Issued rights
  const [issuedRights, setIssuedRights] = useState<IssuedRight[]>([]);
  const [loadingRights, setLoadingRights] = useState(false);

  const contractAddress = process.env.NEXT_PUBLIC_CONTRACT_ADDRESS || '';

  useEffect(() => {
    const initWallet = async () => {
      const manager = WalletManager.getInstance();
      const connected = await manager.getConnectedWallet();
      if (connected) {
        setWallet(connected);
        await checkIssuerRole(connected);
        await loadIssuedRights(connected);
      }
    };
    initWallet();
  }, []);

  const checkIssuerRole = async (walletState: WalletState) => {
    if (!contractAddress) {
      setError('Contract address not configured');
      return;
    }

    try {
      const contract = getReadContract(contractAddress);
      const ISSUER_ROLE = ethers.id('ISSUER_ROLE');
      const hasRole = await contract.hasRole(ISSUER_ROLE, walletState.address);
      setIsIssuer(hasRole);
      if (!hasRole) {
        setError('You do not have ISSUER_ROLE. Contact admin to grant this role.');
      }
    } catch (err) {
      console.error('Error checking issuer role:', err);
    }
  };

  const loadIssuedRights = async (walletState: WalletState) => {
    if (!contractAddress) return;
    setLoadingRights(true);
    try {
      const contract = getReadContract(contractAddress);
      // This is a mock - in production, you'd use contract events or a backend API
      // For now, we'll show empty list until rights are minted
      setIssuedRights([]);
    } catch (err) {
      console.error('Error loading rights:', err);
    } finally {
      setLoadingRights(false);
    }
  };

  const handleMintRight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!wallet || !isIssuer) {
      setError('Not connected or not an issuer');
      return;
    }

    if (!userAddress || !rightType) {
      setError('Please fill in all fields');
      return;
    }

    const manager = WalletManager.getInstance();
    const isValid = await manager.isValidAddress(userAddress);
    if (!isValid) {
      setError('Invalid Ethereum address');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const contract = await getWriteContract(contractAddress, wallet.signer!);
      const tx = await contract.mintRight(userAddress, parseInt(rightType));
      setSuccess('Transaction submitted. Waiting for confirmation...');

      const receipt = await tx.wait();
      setSuccess(
        `Right issued successfully! Token ID: ${receipt?.logs[0]?.topics[1] || 'N/A'}`
      );

      // Clear form
      setUserAddress('');
      setRightType('0');

      // Reload rights
      setTimeout(() => loadIssuedRights(wallet), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to mint right');
    } finally {
      setLoading(false);
    }
  };

  const handleRevokeRight = async (tokenId: string) => {
    if (!wallet || !isIssuer) {
      setError('Not connected or not an issuer');
      return;
    }

    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const contract = await getWriteContract(contractAddress, wallet.signer!);
      const tx = await contract.revokeRight(tokenId);
      setSuccess('Revocation transaction submitted...');

      await tx.wait();
      setSuccess(`Right ${tokenId} revoked successfully!`);

      setTimeout(() => loadIssuedRights(wallet), 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to revoke right');
    } finally {
      setLoading(false);
    }
  };

  if (!wallet) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Issuer Dashboard</h1>
            <p className="text-slate-400 mb-8">Please connect your wallet to continue.</p>
            <Link href="/">
              <Button className="bg-blue-600 hover:bg-blue-700">Back to Home</Button>
            </Link>
          </div>
        </div>
      </main>
    );
  }

  if (!isIssuer) {
    return (
      <main className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
        <div className="container mx-auto px-4 py-12">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-white mb-4">Issuer Dashboard</h1>
            <div className="bg-red-900 border border-red-700 rounded-lg p-6 max-w-md mx-auto mb-8">
              <p className="text-red-100">
                You do not have the ISSUER_ROLE. Contact the contract administrator to grant this
                role to your address.
              </p>
            </div>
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
            <h1 className="text-3xl font-bold text-white mb-2">Issuer Dashboard</h1>
            <p className="text-slate-400">Issue and manage digital rights</p>
          </div>
          <Link href="/">
            <Button variant="outline" className="border-slate-600 text-slate-300 bg-transparent">
              Back to Home
            </Button>
          </Link>
        </div>

        {/* Messages */}
        {error && (
          <div className="mb-6 p-4 bg-red-900 border border-red-700 rounded-lg text-red-100">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-6 p-4 bg-green-900 border border-green-700 rounded-lg text-green-100">
            {success}
          </div>
        )}

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Mint Form */}
          <Card className="lg:col-span-1 bg-slate-800 border-slate-700">
            <CardHeader>
              <CardTitle className="text-white">Mint Right</CardTitle>
              <CardDescription className="text-slate-400">
                Issue a new digital right to a user
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleMintRight} className="space-y-4">
                <div>
                  <Label htmlFor="user-address" className="text-slate-300">
                    User Address
                  </Label>
                  <Input
                    id="user-address"
                    placeholder="0x..."
                    value={userAddress}
                    onChange={(e) => setUserAddress(e.target.value)}
                    className="bg-slate-700 border-slate-600 text-white placeholder-slate-500"
                  />
                </div>

                <div>
                  <Label htmlFor="right-type" className="text-slate-300">
                    Right Type
                  </Label>
                  <Select value={rightType} onValueChange={setRightType}>
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="0" className="text-white">
                        Age Verified
                      </SelectItem>
                      <SelectItem value="1" className="text-white">
                        Consent Granted
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  {loading ? 'Minting...' : 'Mint Right'}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Recent Rights */}
          <div className="lg:col-span-2">
            <Card className="bg-slate-800 border-slate-700">
              <CardHeader>
                <CardTitle className="text-white">Issued Rights</CardTitle>
                <CardDescription className="text-slate-400">
                  Manage rights you have issued
                </CardDescription>
              </CardHeader>
              <CardContent>
                {loadingRights ? (
                  <p className="text-slate-400 text-center py-8">Loading rights...</p>
                ) : issuedRights.length === 0 ? (
                  <p className="text-slate-400 text-center py-8">
                    No rights issued yet. Use the form to issue your first right.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {issuedRights.map((right) => (
                      <div
                        key={right.tokenId}
                        className="bg-slate-700 rounded-lg p-4 flex items-center justify-between"
                      >
                        <div>
                          <p className="text-white font-semibold">
                            {RIGHT_TYPE_LABELS[right.rightType as 0 | 1]}
                          </p>
                          <p className="text-slate-400 text-sm">
                            To: {formatAddress(right.user)}
                          </p>
                          <p className="text-slate-500 text-xs">ID: {right.tokenId}</p>
                        </div>
                        {!right.revoked && (
                          <Button
                            onClick={() => handleRevokeRight(right.tokenId)}
                            disabled={loading}
                            variant="destructive"
                            size="sm"
                          >
                            Revoke
                          </Button>
                        )}
                        {right.revoked && (
                          <span className="text-red-400 text-sm font-semibold">Revoked</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Info Card */}
        <Card className="mt-6 bg-slate-800 border-slate-700">
          <CardHeader>
            <CardTitle className="text-white">Issuer Information</CardTitle>
          </CardHeader>
          <CardContent className="text-slate-300 space-y-2">
            <p>
              <span className="text-slate-400">Your Address:</span> {formatAddress(wallet.address!)}
            </p>
            <p>
              <span className="text-slate-400">Role:</span> ISSUER_ROLE (Active)
            </p>
            <p className="text-sm text-slate-400 mt-4">
              You can mint non-transferable digital rights to users. These rights cannot be
              transferred and can only be revoked by issuers.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
