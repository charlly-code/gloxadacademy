"use client"

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSiteContent } from '@/lib/useSiteContent';

export default function SearchResultPage() {
  const { content } = useSiteContent();
  const router = useRouter();
  const params = useSearchParams();
  const q = (params.get('q') || '').trim();
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [filters, setFilters] = useState<any>(null);
  const [selectedFilters, setSelectedFilters] = useState({
    subjects: [] as string[],
    levels: [] as string[],
    types: [] as string[],
    durations: [] as string[],
    languages: [] as string[]
  });

  useEffect(() => {
    let ignore = false;
    (async () => {
      setLoading(true);
      try {
        // Fetch search results
        const query = q ? `?q=${encodeURIComponent(q)}` : '';
        const res = await fetch(`/api/search${query}`);
        const data = await res.json();
        if (!ignore && res.ok) setResults(Array.isArray(data) ? data : []);

        // Fetch filters
        const filtersRes = await fetch('/api/search/filters');
        const filtersData = await filtersRes.json();
        if (!ignore && filtersRes.ok) setFilters(filtersData);
      } catch {
        if (!ignore) setResults([]);
      } finally {
        if (!ignore) setLoading(false);
      }
    })();
    return () => { ignore = true };
  }, [q]);

  const viewCourse = (slug?: string)=>{
    if (!slug) return;
    router.push(`/course-details?slug=${encodeURIComponent(slug)}`);
  }

  const handleFilterChange = (category: string, value: string) => {
    setSelectedFilters(prev => ({
      ...prev,
      [category]: prev[category].includes(value) 
        ? prev[category].filter(item => item !== value)
        : [...prev[category], value]
    }));
  };
  return (
    <>
    <div className="w-full max-w-6xl flex mx-auto mt-4 px-6">
      <div className="result-section">
        <div className="flex">
          <div className="w-3/12 hidden md:block">
            <div>
              <h2 className="page-subtitle">Filter by</h2>
            </div>
            <form className="mt-4">
              <div className="form-group">
                <p className="form-title">Subject</p>
                {filters?.subjects?.slice(0, 4).map((subject: any, index: number) => (
                  <div key={index} className="mt-2 flex items-center">
                    <input 
                      type="checkbox" 
                      className="search-checkbox"
                      checked={selectedFilters.subjects.includes(subject.name)}
                      onChange={() => handleFilterChange('subjects', subject.name)}
                    />&nbsp;&nbsp;
                    <span className="search-label">{subject.name}</span> <span className="search-count">({subject.count})</span>
                  </div>
                )) || (
                  <div className="mt-2 text-gray-500">Loading subjects...</div>
                )}
                {filters?.subjects?.length > 4 && (
                  <div className="mt-3">
                    <a href="javascript:void(0)" className="underline">Show {filters.subjects.length - 4} more</a>
                  </div>
                )}
              </div>
              <div className="form-group mt-4">
                <p className="form-title flex">Language &nbsp;&nbsp;<img src="/images/language.png" alt="" /></p>
                {filters?.languages?.map((language: any, index: number) => (
                  <div key={index} className="mt-2 flex items-center">
                    <input 
                      type="checkbox" 
                      className="search-checkbox"
                      checked={selectedFilters.languages.includes(language.name)}
                      onChange={() => handleFilterChange('languages', language.name)}
                    />&nbsp;&nbsp;
                    <span className="search-label">{language.name}</span> <span className="search-count">({language.count})</span>
                  </div>
                )) || (
                  <div className="mt-2 text-gray-500">Loading languages...</div>
                )}
              </div>
              <div className="form-group mt-4">
                <p className="form-title flex">Learning Product </p>
                {filters?.products?.map((product: any, index: number) => (
                  <div key={index} className="mt-2 flex items-center">
                    <input 
                      type="checkbox" 
                      className="search-checkbox"
                      checked={selectedFilters.types.includes(product.name)}
                      onChange={() => handleFilterChange('types', product.name)}
                    />&nbsp;&nbsp;
                    <span className="search-label">{product.name}</span> <span className="search-count">({product.count})</span>
                  </div>
                )) || (
                  <div className="mt-2 text-gray-500">Loading products...</div>
                )}
              </div>
              <div className="form-group mt-4">
                <p className="form-title flex">Level</p>
                {filters?.levels?.map((level: any, index: number) => (
                  <div key={index} className="mt-2 flex items-center">
                    <input 
                      type="checkbox" 
                      className="search-checkbox"
                      checked={selectedFilters.levels.includes(level.name)}
                      onChange={() => handleFilterChange('levels', level.name)}
                    />&nbsp;&nbsp;
                    <span className="search-label">{level.name}</span> <span className="search-count">({level.count})</span>
                  </div>
                )) || (
                  <div className="mt-2 text-gray-500">Loading levels...</div>
                )}
              </div>
              <div className="form-group mt-4">
                <p className="form-title flex">Duration</p>
                {filters?.durations?.map((duration: any, index: number) => (
                  <div key={index} className="mt-2 flex items-center">
                    <input 
                      type="checkbox" 
                      className="search-checkbox"
                      checked={selectedFilters.durations.includes(duration.name)}
                      onChange={() => handleFilterChange('durations', duration.name)}
                    />&nbsp;&nbsp;
                    <span className="search-label">{duration.name}</span> <span className="search-count">({duration.count})</span>
                  </div>
                )) || (
                  <div className="mt-2 text-gray-500">Loading durations...</div>
                )}
              </div>
            </form>
          </div>
          <div className="w-full md:w-9/12">
            <h2 className="page-subtitle">{q ? `Results for "${q}"` : (content.courses_heading || 'Browse courses')}</h2>
            {loading ? (
              <div className="mt-4">Loading...</div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 mt-4 gap-4">
                {results.length === 0 ? (
                  <div className="col-span-full text-gray-600">No results found.</div>
                ) : results.map((c:any) => (
                  <div key={c.id} onClick={()=>viewCourse(c.slug)} className="p-2 cursor-pointer bg-[#fcfcff] rounded relative inline-block border border-[#e5e1e2] h-full">
                    <img src={c.imageUrl || "/images/blog.png"} className="w-full h-48 rounded object-cover" alt={c.title || "Course"} />
                    <div className="absolute top-2 left-0 right-0 flex justify-end">
                      <div className="custom-badge">
                        {c.priceCents > 0 ? 'Paid' : 'Free'}
                      </div>
                    </div>
                    <div className="mt-2">
                      <div className="flex items-center">
                        <img src="/images/school-logo.png" alt="" /> &nbsp;&nbsp;
                        <div>
                          <span className="school-name">{c?.instructor?.user?.fullName || 'Gloxad Academy'}</span>
                        </div>
                      </div>
                      <p className="course-title mt-2 truncate">{c.title}</p>
                      <div className="text-yellow-500 text-sm mt-2">
                        <span className="course-duration">{c.courseType || (c.selfPaced ? 'Self-paced' : 'Cohort-based')}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="journey-card mt-5">
              <h2 className="journey-title text-center">{content.how_it_works_heading || 'What brings you to Gloxad today?'}</h2>
              <div className="flex mt-4 w-full justify-center p-4">
                <div className="w-3/12">
                    <div className="flex justify-center items-center">
                      <img src="/images/start.png" alt="" /> &nbsp;&nbsp;
                      <p className="journey-sutitle">Start my career</p>
                    </div>
                </div>
                <div className="w-3/12">
                    <div className="flex justify-center items-center">
                      <img src="/images/change.png" alt="" /> &nbsp;&nbsp;
                      <p className="journey-sutitle">Change my career</p>
                    </div>
                </div>
                <div className="w-3/12">
                    <div className="flex justify-center items-center">
                      <img src="/images/grow.png" alt="" /> &nbsp;&nbsp;
                      <p className="journey-sutitle">Grow in my current role</p>
                    </div>
                </div>
                <div className="w-3/12">
                    <div className="flex justify-center items-center">
                      <img src="/images/explore.png" alt="" /> &nbsp;&nbsp;
                      <p className="journey-sutitle">Explore topics outside of work</p>
                    </div>
                </div>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 mt-4 gap-4">
              {(results.slice(0, 6)).map((c:any) => (
                <div key={c.id} onClick={()=>viewCourse(c.slug)} className="p-4 cursor-pointer bg-[#fcfcff] rounded relative inline-block border border-[#e5e1e2] h-full">
                  <img src="/images/blog.png" className="w-full h-auto rounded" alt="Course" />
                  <div className="absolute top-2 left-0 right-0 flex justify-end">
                    <div className="custom-badge">
                      {c.priceCents > 0 ? 'Paid' : 'Free'}
                    </div>
                  </div>
                  <div className="mt-2">
                    <div className="flex items-center">
                      <img src="/images/school-logo.png" alt="" /> &nbsp;&nbsp;
                      <div>
                        <span className="school-name">{c?.instructor?.user?.fullName || 'Gloxad Academy'}</span>
                      </div>
                    </div>
                    <p className="course-title mt-2">{c.title}</p>
                    <div className="text-yellow-500 text-sm mt-2">
                      <span className="course-duration">{c.courseType || (c.selfPaced ? 'Self-paced' : 'Cohort-based')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>

    </> 
    
  );
}

