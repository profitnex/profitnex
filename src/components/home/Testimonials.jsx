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
    <section className="py-24 bg-white relative overflow-hidden">
      <div className="absolute top-20 right-0 w-72 h-72 bg-blue-50 rounded-full blur-3xl opacity-60 -z-10"></div>
      <div className="absolute bottom-10 left-0 w-72 h-72 bg-purple-50 rounded-full blur-3xl opacity-60 -z-10"></div>

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            <h4 className="text-blue-600 font-bold uppercase tracking-widest text-sm mb-3">User Feedback</h4>
            <h2 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-6">What Our Customers Say</h2>
            <p className="text-gray-500 text-lg">
              Join thousands of satisfied users who trust Exonpay for their daily currency exchanges.
            </p>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {loading
            ? [1, 2, 3].map((card) => (
                <div key={card} className="p-8 rounded-[2.5rem] bg-white border border-gray-100 shadow-sm animate-pulse">
                  <div className="h-4 w-24 bg-gray-100 rounded mb-6"></div>
                  <div className="h-20 bg-gray-100 rounded mb-8"></div>
                  <div className="flex items-center gap-4 border-t border-gray-50 pt-6">
                    <div className="w-14 h-14 rounded-full bg-gray-100"></div>
                    <div className="space-y-2">
                      <div className="h-3 w-28 bg-gray-100 rounded"></div>
                      <div className="h-3 w-20 bg-gray-100 rounded"></div>
                    </div>
                  </div>
                </div>
              ))
            : null}

          {!loading && !reviews.length ? (
            <div className="col-span-full border border-dashed border-gray-200 rounded-[2.5rem] p-10 text-center text-gray-500">
              <p className="text-lg font-semibold text-gray-800">No approved reviews yet</p>
              <p className="text-sm mt-2">Once reviews are approved by admin, they will appear here.</p>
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
              className="p-8 rounded-[2.5rem] bg-white border border-gray-100 shadow-sm hover:shadow-xl hover:border-blue-100 transition-all duration-500 relative group"
            >
              <div className="absolute top-6 right-8 text-blue-50/50 group-hover:text-blue-100 transition-colors">
                <Quote size={60} fill="currentColor" />
              </div>

              <div className="flex space-x-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    size={18}
                    className={`${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`}
                  />
                ))}
              </div>

              <p className="text-gray-600 mb-8 leading-relaxed italic relative z-10">
                "{review.comment}"
              </p>

              <div className="flex items-center space-x-4 border-t border-gray-50 pt-6">
                <div className="relative">
                  <img
                    src={review.image}
                    alt={review.name}
                    className="w-14 h-14 rounded-full object-cover border-2 border-white shadow-md"
                  />
                  <div className="absolute -bottom-1 -right-1 bg-white rounded-full">
                    <CheckCircle2 size={18} className="text-blue-600 fill-white" />
                  </div>
                </div>
                <div>
                  <h4 className="font-bold text-gray-900">{review.name}</h4>
                  <p className="text-xs text-blue-600 font-semibold mb-1 uppercase tracking-wide">{review.role}</p>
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
              <img
                key={i}
                className="w-12 h-12 rounded-full border-4 border-white shadow-sm"
                src={`https://i.pravatar.cc/150?u=${i + 10}`}
                alt="user"
              />
            ))}
            <div className="w-12 h-12 rounded-full border-4 border-white bg-blue-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
              10k+
            </div>
          </div>
          <p className="text-gray-500 font-medium">
            Trusted by more than <span className="text-blue-600 font-bold">10,000+ users</span> globally
          </p>
        </motion.div>
      </div>
    </section>
  );
};

export default Testimonials;
