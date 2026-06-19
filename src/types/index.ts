import { Role, ProductCategory, DepositStatus, WithdrawalStatus } from "@prisma/client";

export interface User {
  id: string;
  username: string;
  email: string;
  role: Role;
  image?: string | null;
  referralCode: string;
  referredBy?: string | null;
  createdAt: Date;
}

export interface Wallet {
  id: string;
  userId: string;
  zemenitCoin: number;
  zemenitOre: number;
  coal: number;
  updatedAt: Date;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  images: string[];
  stock: number;
  category: ProductCategory;
  sellerId: string;
  seller?: { username: string };
  accUsername?: string | null;
  accPassword?: string | null;
  createdAt: Date;
  updatedAt: Date;
  _count?: {
    comments: number;
    ratings: number;
  };
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: string;
  description: string;
  createdAt: Date;
}

export interface Deposit {
  id: string;
  userId: string;
  amount: number;
  receiptImage: string;
  txLastFive: string;
  status: DepositStatus;
  createdAt: Date;
}

export interface Withdrawal {
  id: string;
  userId: string;
  amount: number;
  method: string;
  address: string;
  status: WithdrawalStatus;
  createdAt: Date;
}

export interface Comment {
  id: string;
  content: string;
  userId: string;
  user: { username: string; image?: string | null };
  productId: string;
  createdAt: Date;
  replies?: Comment[];
}
