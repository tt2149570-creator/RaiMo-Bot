"use client";

import { useEffect, useState, use } from "react";
import {
  ShoppingCart,
  User,
  MessageSquare,
  Star,
  ShieldCheck,
  Package,
  Calendar,
  ChevronRight,
  ArrowLeft,
  Edit,
  Trash2
} from "lucide-react";
import { formatPrice, cn } from "@/lib/utils";
import Link from "next/link";
import { toast } from "react-hot-toast";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Product, Comment } from "@/types";

export default function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: session } = useSession();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    fetchProduct();
    fetchComments();
  }, [id]);

  const fetchProduct = async () => {
    try {
      const res = await fetch(`/api/products/${id}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      setProduct(data);
    } catch (e) {
      toast.error("Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    const res = await fetch(`/api/comments?productId=${id}`);
    const data = await res.json();
    setComments(data);
  };

  const handlePurchase = async () => {
    if (!session) {
      toast.error("Please login to purchase");
      return;
    }

    setBuying(true);
    try {
      const res = await fetch("/api/products/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, quantity: 1 }),
      });
      const data = await res.json();

      if (res.ok) {
        toast.success("Purchase successful!");
        fetchProduct();
      } else {
        toast.error(data.error);
      }
    } catch (error) {
      toast.error("Purchase failed");
    } finally {
      setBuying(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        toast.success("Product deleted");
        router.push("/marketplace");
      }
    } catch (e) {
      toast.error("Failed to delete product");
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;

    try {
      const res = await fetch("/api/comments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: id, content: newComment }),
      });
      if (res.ok) {
        setNewComment("");
        fetchComments();
        toast.success("Comment posted");
      }
    } catch (error) {
      toast.error("Failed to post comment");
    }
  };

  if (loading) return <div className="h-96 flex items-center justify-center">Loading product...</div>;
  if (!product) return <div className="h-96 flex items-center justify-center">Product not found</div>;

  const isOwner = (session?.user as any)?.id === product.sellerId;
  const isAdmin = (session?.user as any)?.role === "ADMIN";

  return (
    <div className="max-w-6xl mx-auto space-y-12">
      <div className="flex items-center justify-between">
        <Link href="/marketplace" className="flex items-center gap-2 text-zinc-500 hover:text-white transition-colors w-fit">
          <ArrowLeft size={20} /> Back to Marketplace
        </Link>
        {(isOwner || isAdmin) && (
          <div className="flex gap-4">
            <button className="flex items-center gap-2 bg-zinc-800 text-white px-4 py-2 rounded-xl hover:bg-zinc-700 transition-colors">
              <Edit size={18} /> Edit Product
            </button>
            <button
              onClick={handleDelete}
              className="flex items-center gap-2 bg-red-500/10 text-red-500 px-4 py-2 rounded-xl hover:bg-red-500 hover:text-white transition-colors"
            >
              <Trash2 size={18} /> Delete
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        <div className="space-y-6">
          <div className="aspect-square bg-zinc-900 rounded-[40px] overflow-hidden border border-zinc-800">
            <img
              src={product.images[0] || "https://placehold.co/800x800?text=Product"}
              alt={product.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="grid grid-cols-4 gap-4">
            {product.images.map((img: string, i: number) => (
              <div key={i} className="aspect-square bg-zinc-900 rounded-2xl overflow-hidden border border-zinc-800 cursor-pointer hover:border-yellow-500 transition-colors">
                <img src={img} alt="" className="w-full h-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col">
          <div className="space-y-2 mb-6">
            <div className="flex items-center gap-2">
              <span className="bg-yellow-500/10 text-yellow-500 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-yellow-500/20">
                {product.category.replace("_", " ")}
              </span>
              <span className={cn(
                "text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border",
                product.stock > 0 ? "bg-green-500/10 text-green-500 border-green-500/20" : "bg-red-500/10 text-red-500 border-red-500/20"
              )}>
                {product.stock > 0 ? `In Stock: ${product.stock}` : "Out of Stock"}
              </span>
            </div>
            <h1 className="text-4xl font-black">{product.name}</h1>
          </div>

          <div className="flex items-center gap-6 mb-8 py-6 border-y border-zinc-100 dark:border-zinc-800">
            <div>
              <p className="text-[10px] text-zinc-500 font-bold uppercase mb-1">Price</p>
              <p className="text-4xl font-black text-yellow-500">{formatPrice(product.price)}</p>
            </div>
            <div className="h-10 w-px bg-zinc-800" />
            <div>
              <p className="text-[10px] text-zinc-500 font-bold uppercase mb-1">Seller</p>
              <Link href={`/profile/${product.sellerId}`} className="flex items-center gap-2 font-bold hover:text-yellow-500 transition-colors">
                <User size={16} /> {product.seller?.username}
              </Link>
            </div>
          </div>

          <div className="space-y-4 mb-10 flex-1">
            <h3 className="font-bold flex items-center gap-2"><ChevronRight size={18} className="text-yellow-500" /> Description</h3>
            <p className="text-zinc-500 leading-relaxed">{product.description}</p>
          </div>

          <div className="space-y-4">
            <button
              onClick={handlePurchase}
              disabled={buying || product.stock <= 0}
              className="w-full bg-yellow-500 text-zinc-950 py-5 rounded-[20px] font-black text-xl flex items-center justify-center gap-3 hover:bg-yellow-400 active:scale-[0.98] transition-all shadow-xl shadow-yellow-500/20 disabled:opacity-50 disabled:grayscale"
            >
              <ShoppingCart size={24} /> {buying ? "PROCESSING..." : "PURCHASE NOW"}
            </button>
            <div className="flex items-center justify-center gap-6 text-[10px] font-bold text-zinc-500 uppercase tracking-widest">
              <span className="flex items-center gap-1"><ShieldCheck size={14} className="text-green-500" /> Secure Trade</span>
              <span className="flex items-center gap-1"><Package size={14} className="text-blue-500" /> Instant Delivery</span>
              <span className="flex items-center gap-1"><Calendar size={14} className="text-purple-500" /> 24/7 Support</span>
            </div>
          </div>
        </div>
      </div>

      <div className="pt-12 border-t border-zinc-800">
        <h2 className="text-2xl font-black mb-8 flex items-center gap-3">
          <MessageSquare className="text-yellow-500" /> Comments & Reviews ({comments.length})
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          <div className="lg:col-span-2 space-y-8">
            {session && (
              <form onSubmit={handleComment} className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-zinc-800 flex-shrink-0" />
                <div className="flex-1 space-y-3">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Write a comment..."
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-2xl p-4 min-h-[100px] focus:outline-none focus:ring-2 focus:ring-yellow-500"
                  />
                  <button className="bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-white px-6 py-2.5 rounded-xl font-bold hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors">
                    Post Comment
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-6">
              {comments.map((comment) => (
                <div key={comment.id} className="flex gap-4 p-6 bg-zinc-900/50 rounded-3xl border border-zinc-800">
                  <div className="w-10 h-10 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-500 font-bold uppercase border border-yellow-500/20">
                    {comment.user.username[0]}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold">{comment.user.username}</h4>
                      <span className="text-[10px] text-zinc-500 font-bold uppercase">{new Date(comment.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className="text-zinc-400 text-sm">{comment.content}</p>
                  </div>
                </div>
              ))}
              {comments.length === 0 && <p className="text-zinc-600 text-center py-10 italic">No comments yet. Be the first to say something!</p>}
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-3xl p-8 text-center space-y-4">
              <div className="flex items-center justify-center gap-1 text-yellow-500">
                {[1,2,3,4,5].map(i => <Star key={i} size={24} fill="currentColor" />)}
              </div>
              <h3 className="text-4xl font-black">5.0</h3>
              <p className="text-zinc-500 text-sm font-bold uppercase tracking-widest">Average Product Rating</p>
              <div className="pt-4 border-t border-zinc-800">
                <button className="text-sm font-bold text-yellow-500 hover:underline">Rate this product</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
