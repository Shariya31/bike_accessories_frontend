import { HeroCarousel } from '@/components/application/Carousel/HeroCarousel';
import HeroSection from '@/components/application/HeroSection/HeroSection';
import { ShopByBike } from '@/components/application/ShopByBike/ShopByBike';
import React from 'react'

const page = () => {
  return (
    <div className="space-y-8">
      {/* HERO */}
      {/* <HeroCarousel /> */}
      <HeroSection/>

      {/* POPULAR BIKES */}
      <section>
        <h2 className="text-xl font-semibold mb-4">
         <ShopByBike/>
        </h2>
      </section>

      {/* CATEGORIES */}
      <section>
        <h2 className="text-xl font-semibold mb-4">
          Shop by Category
        </h2>
      </section>
    </div>
  );
}

export default page
