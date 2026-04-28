/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Calendar } from 'lucide-react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { dbService } from '../services/dbService';
import { formatDate } from '../lib/utils';

export default function LatestPosts() {
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const data = await dbService.getBlogPosts();
        setPosts(data.slice(0, 3)); // show top 3
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchPosts();
  }, []);

  return (
    <section className="relative py-16 md:py-32 px-4 overflow-hidden bg-[#020b22]">
      {/* Animated Background */}
      <motion.div 
        className="absolute inset-0 bg-cover bg-center opacity-10 mix-blend-screen"
        style={{ backgroundImage: 'url("https://picsum.photos/seed/horseracingjockey/1920/1080?blur=2")' }}
        animate={{
          scale: [1, 1.1, 1],
          x: [0, -30, 0],
          y: [0, -10, 0]
        }}
        transition={{
          duration: 30,
          repeat: Infinity,
          ease: "linear"
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#020b22] via-[#040e29]/90 to-[#020b22]" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_right,rgba(255,204,0,0.05),transparent_50%)] z-10" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 md:mb-16 border-l-4 border-[#ffcc00] pl-6 md:pl-8">
          <div>
            <h2 className="text-3xl md:text-5xl font-black text-white italic tracking-tighter mb-4 underline decoration-[#ffcc00] decoration-4 underline-offset-8">
              Son <span className="text-gray-400">Yazılar</span>
            </h2>
          </div>
          <div className="max-w-md">
            <p className="text-gray-400 text-sm md:text-base font-medium">
              At yarışı tutkunları için en güncel analizler ve ALTILIYAKALATANADAM hakkında tüm merak ettikleriniz!
            </p>
          </div>
        </div>

        {loading ? (
           <div className="text-center py-20 text-gray-500 italic">Yükleniyor...</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {posts.length === 0 ? (
               <div className="col-span-3 text-center text-gray-500 italic">Henüz blog yazısı bulunmuyor.</div>
            ) : (
              posts.map((post, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  whileHover={{ y: -10 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-[#040e29] border border-[#ffcc00]/20 rounded-3xl overflow-hidden shadow-[0_0_30px_rgba(255,204,0,0.05)] group cursor-pointer relative z-20 hover:border-[#ffcc00]/50 transition-colors"
                >
                  <Link to={`/blog/${post.slug}`}>
                    <div className="h-56 md:h-64 overflow-hidden relative">
                      <img 
                        src={post.image || `https://picsum.photos/seed/${post.id}/600/400`} 
                        alt={post.title} 
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#040e29] via-transparent to-transparent opacity-80" />
                    </div>
                    <div className="p-6 md:p-8">
                      <div className="flex items-center space-x-2 text-[#ffcc00] mb-3 md:mb-4">
                        <Calendar size={14} />
                        <span className="text-[10px] font-black uppercase tracking-widest">
                           {formatDate(post.createdAt, { day: '2-digit', month: '2-digit', year: 'numeric' })}
                        </span>
                      </div>
                      <h3 className="text-lg md:text-xl font-black text-white mb-3 md:mb-4 line-clamp-2 leading-tight tracking-tight group-hover:text-[#ffcc00] transition-colors uppercase italic">
                        {post.title}
                      </h3>
                      <p className="text-gray-500 text-xs md:text-sm font-medium line-clamp-3 leading-relaxed whitespace-pre-wrap">
                        {post.content?.substring(0, 100)}...
                      </p>
                    </div>
                  </Link>
                </motion.div>
              ))
            )}
          </div>
        )}
      </div>
    </section>
  );
}

