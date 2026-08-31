'use client';

import { useState } from 'react';
import { ShopProvider } from '@/app/components/CartContext';
import Loader from '@/app/components/Loader';
import Navbar from '@/app/components/Navbar';
import CartDrawer from '@/app/components/CartDrawer';
import ProductDetail from '@/app/components/ProductDetail';
import Toast from '@/app/components/Toast';
import HeroScene from '@/app/components/scenes/HeroScene';
import FruitScene from '@/app/components/scenes/FruitScene';
import CellarScene from '@/app/components/scenes/CellarScene';
import BottleScene from '@/app/components/scenes/BottleScene';
import PourScene from '@/app/components/scenes/PourScene';
import { CollectionScene, TableSection } from '@/app/components/Shop';
import { CraftQuote, MakingRail } from '@/app/components/Editorial';
import { EstateSection, FinalScene, Footer } from '@/app/components/Closing';

export default function Experience() {
  const [loaded, setLoaded] = useState(false);

  return (
    <ShopProvider>
      <a href="#collection" className="skip">Skip to the collection</a>
      {!loaded && <Loader onDone={() => setLoaded(true)} />}
      <Navbar />
      <main id="top">
        <HeroScene />
        <FruitScene />
        <CellarScene />
        <BottleScene />
        <PourScene />
        <MakingRail />
        <CraftQuote />
        <CollectionScene />
        <TableSection />
        <EstateSection />
        <FinalScene />
      </main>
      <Footer />
      <CartDrawer />
      <ProductDetail />
      <Toast />
      <div className="grain" aria-hidden="true" />
    </ShopProvider>
  );
}
