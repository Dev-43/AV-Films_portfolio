import StudioAtmosphere from '@/components/reactbits/StudioAtmosphere'
import Navbar from '@/components/ui/Navbar'
import HeroSection from '@/components/sections/HeroSection'
import ScrollVelocity from '@/components/reactbits/ScrollVelocity'
import PhotoGallery from '@/components/sections/PhotoGallery'
import VideoGallery from '@/components/sections/VideoGallery'
import Filmmakers from '@/components/sections/Filmmakers'
import InstagramFeed from '@/components/sections/InstagramFeed'
import InquirySection from '@/components/sections/InquirySection'
import Footer from '@/components/sections/Footer'

export default function Home() {
  return (
    <main className="relative w-full max-w-full overflow-x-clip bg-paper text-ink">
      <StudioAtmosphere />
      <Navbar />
      <div className="relative z-10">
        <HeroSection />
        <ScrollVelocity />
        <PhotoGallery />
        <VideoGallery />
        <Filmmakers />
        <InstagramFeed />
        <InquirySection />
        <Footer />
      </div>
    </main>
  )
}
