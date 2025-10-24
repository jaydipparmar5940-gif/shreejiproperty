import { Users, Award, TrendingUp, Shield } from "lucide-react";

const About = () => {
  return (
    <section id="about" className="py-20 bg-background">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-bold mb-4">
            About <span className="text-primary">Shreeji Property</span>
          </h2>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Your trusted partner for premium land investments in Gujarat
          </p>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-16">
          <div>
            <h3 className="text-2xl font-bold mb-4">Who We Are</h3>
            <p className="text-muted-foreground mb-4">
              Shreeji Property is a leading property dealer specializing in agricultural, 
              commercial, and industrial land transactions in the Anand region of Gujarat. 
              With years of experience and deep local knowledge, we help our clients make 
              informed investment decisions.
            </p>
            <p className="text-muted-foreground mb-4">
              Led by Mayur Parmar, our team is committed to providing transparent, 
              reliable, and professional service. We handle all aspects of property 
              transactions including documentation, legal verification, and registration support.
            </p>
            <p className="text-muted-foreground">
              Whether you're looking to buy agricultural land for farming, commercial plots 
              for business, or industrial land for manufacturing, we're here to guide you 
              through every step of the process.
            </p>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-2 gap-6">
            <div className="bg-muted/50 p-6 rounded-lg text-center">
              <Users className="h-8 w-8 text-primary mx-auto mb-3" />
              <h4 className="text-3xl font-bold mb-2">500+</h4>
              <p className="text-sm text-muted-foreground">Happy Clients</p>
            </div>
            <div className="bg-muted/50 p-6 rounded-lg text-center">
              <Award className="h-8 w-8 text-primary mx-auto mb-3" />
              <h4 className="text-3xl font-bold mb-2">10+</h4>
              <p className="text-sm text-muted-foreground">Years Experience</p>
            </div>
            <div className="bg-muted/50 p-6 rounded-lg text-center">
              <TrendingUp className="h-8 w-8 text-primary mx-auto mb-3" />
              <h4 className="text-3xl font-bold mb-2">1000+</h4>
              <p className="text-sm text-muted-foreground">Properties Sold</p>
            </div>
            <div className="bg-muted/50 p-6 rounded-lg text-center">
              <Shield className="h-8 w-8 text-primary mx-auto mb-3" />
              <h4 className="text-3xl font-bold mb-2">100%</h4>
              <p className="text-sm text-muted-foreground">Verified Documents</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default About;
