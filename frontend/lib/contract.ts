import { ethers } from 'ethers';

// Contract ABI (simplified from Solidity contract)
export const CONTRACT_ABI = [
  {
    inputs: [],
    name: 'AGE_VERIFIED',
    outputs: [{ internalType: 'uint8', name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [],
    name: 'CONSENT_GRANTED',
    outputs: [{ internalType: 'uint8', name: '', type: 'uint8' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'uint8', name: 'rightType', type: 'uint8' },
    ],
    name: 'mintRight',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'tokenId', type: 'uint256' }],
    name: 'revokeRight',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { internalType: 'address', name: 'user', type: 'address' },
      { internalType: 'uint8', name: 'rightType', type: 'uint8' },
    ],
    name: 'hasValidRight',
    outputs: [{ internalType: 'bool', name: '', type: 'bool' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'tokenId', type: 'uint256' }],
    name: 'getRightDetails',
    outputs: [
      { internalType: 'uint8', name: 'rightType', type: 'uint8' },
      { internalType: 'address', name: 'issuer', type: 'address' },
      { internalType: 'bool', name: 'revoked', type: 'bool' },
      { internalType: 'uint256', name: 'issuedAt', type: 'uint256' },
    ],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'address', name: 'user', type: 'address' }],
    name: 'getUserTokens',
    outputs: [{ internalType: 'uint256[]', name: '', type: 'uint256[]' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    inputs: [{ internalType: 'uint256', name: 'tokenId', type: 'uint256' }],
    name: 'balanceOf',
    outputs: [{ internalType: 'uint256', name: '', type: 'uint256' }],
    stateMutability: 'view',
    type: 'function',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'address', name: 'user', type: 'address' },
      { indexed: true, internalType: 'uint256', name: 'tokenId', type: 'uint256' },
      { indexed: false, internalType: 'uint8', name: 'rightType', type: 'uint8' },
      { indexed: true, internalType: 'address', name: 'issuer', type: 'address' },
    ],
    name: 'RightIssued',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, internalType: 'uint256', name: 'tokenId', type: 'uint256' },
      { indexed: true, internalType: 'address', name: 'issuer', type: 'address' },
    ],
    name: 'RightRevoked',
    type: 'event',
  },
];

// Right types enum
export enum RightType {
  AGE_VERIFIED = 0,
  CONSENT_GRANTED = 1,
}

export const RIGHT_TYPE_LABELS: { [key in RightType]: string } = {
  [RightType.AGE_VERIFIED]: 'Age Verified',
  [RightType.CONSENT_GRANTED]: 'Consent Granted',
};

// Get contract instance for reading (public RPC)
export function getReadContract(contractAddress: string) {
  const provider = new ethers.JsonRpcProvider(
    process.env.NEXT_PUBLIC_RPC_URL || 'https://sepolia.infura.io/v3/'
  );
  return new ethers.Contract(contractAddress, CONTRACT_ABI, provider);
}

// Get contract instance for writing (with signer)
export async function getWriteContract(contractAddress: string, signer: ethers.Signer) {
  return new ethers.Contract(contractAddress, CONTRACT_ABI, signer);
}

// Utility function to format address
export function formatAddress(address: string): string {
  return `${address.substring(0, 6)}...${address.substring(address.length - 4)}`;
}

// Utility function to get right type label
export function getRightTypeLabel(rightType: number): string {
  return RIGHT_TYPE_LABELS[rightType as RightType] || 'Unknown';
}
