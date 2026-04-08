import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Map, Users, Wallet, Navigation, CloudSun, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { features } from "@/data/mockData";

const iconMap: Record<string, React.ReactNode> = {
  Map: <Map className="h-8 w-8" />,
  Users: <Users className="h-8 w-8" />,
  Wallet: <Wallet className="h-8 w-8" />,
  Navigation: <Navigation className="h-8 w-8" />,
  CloudSun: <CloudSun className="h-8 w-8" />,
  Star: <Star className="h-8 w-8" />,
};

const Landing = () => (
  <div>
    {/* Hero */}
    <section className="relative overflow-hidden bg-gradient-to-br from-primary/10 via-secondary/5 to-background py-20 md:py-32">
      <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=1920&h=1080&fit=crop')] bg-cover bg-center opacity-10" />
      <div className="container relative z-10 text-center">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6"
        >
          Explore the World with
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> TravelMate</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10"
        >
          Plan trips, find travel companions, track expenses, and discover amazing destinations — all in one place.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-col sm:flex-row gap-4 justify-center"
        >
          <Button asChild size="lg" className="text-base px-8">
            <Link to="/login">Get Started</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="text-base px-8">
            <Link to="/dashboard">Learn More</Link>
          </Button>
        </motion.div>
      </div>
    </section>

    {/* Features */}
    <section className="container py-20">
      <div className="text-center mb-14">
        <h2 className="text-3xl font-bold mb-3">Everything You Need</h2>
        <p className="text-muted-foreground max-w-lg mx-auto">Powerful tools designed to make your travels seamless and memorable.</p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: i * 0.08 }}
          >
            <Card className="h-full hover:shadow-lg transition-shadow border-border/50">
              <CardContent className="p-6 flex flex-col items-center text-center gap-4">
                <div className="p-3 rounded-xl bg-primary/10 text-primary">{iconMap[f.icon]}</div>
                <h3 className="font-semibold text-lg">{f.title}</h3>
                <p className="text-sm text-muted-foreground">{f.description}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </section>
  </div>
);

export default Landing;
