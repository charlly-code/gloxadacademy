"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay } from "swiper/modules";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import "swiper/css";
import "swiper/css/autoplay";

type Category = {
  id: string;
  name: string;
  slug: string;
};

export default function CourseOneSwiper() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/categories');
        const data = res.ok ? await res.json() : [];
        setCategories(data.slice(0, 8)); // Show first 8 categories
      } catch (error) {
        console.error('Error fetching categories:', error);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleCategoryClick = (category: Category) => {
    router.push(`/search?category=${category.slug}`);
  };

  if (loading) {
    return (
      <div className="mySwiper w-full">
        <div className="text-center py-8 text-gray-500">Loading categories...</div>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="mySwiper w-full">
        <div className="text-center py-8 text-gray-500">No categories available at the moment.</div>
      </div>
    );
  }

  return (
    <Swiper
      className="mySwiper w-full"
      modules={[Autoplay]}
      spaceBetween={5}
      slidesPerView={1}
      autoplay={{ delay: 3000 }}
      loop={true}
      breakpoints={{
        320: { slidesPerView: 2, spaceBetween: 18 },
        640: { slidesPerView: 3, spaceBetween: 15 },
        1024: { slidesPerView: 5, spaceBetween: 10 },
      }}
    >
      {categories.map((category, index) => (
        <SwiperSlide key={category.id || index} className="!flex !justify-center">
          <button 
            type="button" 
            className="course-one-tab whitespace-nowrap inactive-tab w-full"
            onClick={() => handleCategoryClick(category)}
          >
            <img 
              src={`/images/course-1/${category.slug}.png`} 
              className="course-1-img" 
              alt={category.name} 
            />
            <span className="course-1-label ml-2">{category.name}</span>
          </button>
        </SwiperSlide>
      ))}
    </Swiper>
  );
}