"use client";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star, Quote, CheckCircle2 } from "lucide-react";

const Testimonials = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      try {
        const res = await fetch("/api/reviews/public?limit=6");
        if (!res.ok) {
          throw new Error("Failed to load reviews");
        }
        const data = await res.json();
        if (isMounted) {
          setReviews(data?.items || []);
        }
      } catch {
        if (isMounted) {
          setReviews([]);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="relative overflow-hidden bg-white py-24">
      <div className="absolute top-20 right-0 h-72 w-72 rounded-full bg-slate-50 blur-3xl opacity-70 -z-10"></div>
      <div className="absolute bottom-10 left-0 h-72 w-72 rounded-full bg-slate-50 blur-3xl opacity-70 -z-10"></div>

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h4 className="mb-3 text-sm font-bold uppercase tracking-widest text-slate-500">User Feedback</h4>
            <h2 className="mb-6 text-4xl font-extrabold text-gray-900 md:text-5xl">What Our Customers Say</h2>
            <p className="text-lg text-gray-500">
              Join thousands of satisfied users who trust Exonpay for their daily currency exchanges.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {loading
            ? [1, 2, 3].map((card) => (
                <div key={card} className="animate-pulse rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-sm">
                  <div className="mb-6 h-4 w-24 rounded bg-gray-100"></div>
                  <div className="mb-8 h-20 rounded bg-gray-100"></div>
                  <div className="flex items-center gap-4 border-t border-gray-50 pt-6">
                    <div className="h-14 w-14 rounded-full bg-gray-100"></div>
                    <div className="space-y-2">
                      <div className="h-3 w-28 rounded bg-gray-100"></div>
                      <div className="h-3 w-20 rounded bg-gray-100"></div>
                    </div>
                  </div>
                </div>
              ))
            : null}

          {!loading && !reviews.length ? (
            <div className="col-span-full rounded-[2.5rem] border border-dashed border-gray-200 p-10 text-center text-gray-500">
              <p className="text-lg font-semibold text-gray-800">No approved reviews yet</p>
              <p className="mt-2 text-sm">Once reviews are approved by admin, they will appear here.</p>
            </div>
          ) : null}

          {reviews.map((review, index) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              viewport={{ once: true }}
              whileHover={{ y: -5 }}
              className="relative rounded-[2.5rem] border border-slate-200 bg-white p-8 shadow-[0_18px_60px_rgba(15,23,42,0.05)] transition-all duration-500 hover:border-slate-200 hover:shadow-[0_28px_90px_rgba(15,23,42,0.08)] group"
            >
              <div className="absolute top-6 right-8 text-slate-100 transition-colors group-hover:text-slate-200">
                <Quote size={60} fill="currentColor" />
              </div>

              <div className="mb-6 flex space-x-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={`${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-200"}`}
                  />
                ))}
              </div>

              <p className="relative z-10 mb-8 leading-relaxed text-gray-600 italic">
                &ldquo;{review.comment}&rdquo;
              </p>

              <div className="flex items-center space-x-4 border-t border-gray-50 pt-6">
                <div className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={review.image}
                    alt={review.name}
                    className="h-14 w-14 rounded-full border-2 border-white object-cover shadow-md"
                  />
                  <div className="absolute -bottom-1 -right-1 rounded-full bg-white">
                    <CheckCircle2 size={18} className="fill-white text-slate-500" />
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{review.name}</h4>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{review.role}</p>
                  <p className="text-xs text-gray-400">{review.location}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          className="mt-20 flex flex-col items-center justify-center space-y-4"
        >
          <div className="flex -space-x-3">
            {[1, 2, 3, 4, 5].map((i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                key={i}
                className="h-12 w-12 rounded-full border-4 border-white shadow-sm"
                src={`https://i.pravatar.cc/150?u=${i + 10}`}
                alt="user"
              />
            ))}
            <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-slate-500 text-xs font-bold text-white shadow-sm">
              10k+
            </div>
          </div>
          <p className="font-medium text-gray-500">
            Trusted by more than <span className="font-bold text-slate-500">10,000+ users</span> globally
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;

