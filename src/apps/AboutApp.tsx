"use client";

import { portfolioConfig } from "@/config/portfolio";
import { Badge } from "@/components/ui/badge";
import { GraduationCap, Briefcase, Heart, Cpu } from "lucide-react";

export default function AboutApp() {
  return (
    <div className="h-full flex flex-col p-8 text-white max-w-4xl mx-auto">
      <div className="flex flex-col md:flex-row gap-12 items-start">
        {/* Left Side: Photo & Quick Info */}
        <div className="flex-shrink-0 flex flex-col items-center gap-6">
          <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-blue-500 to-purple-500 flex items-center justify-center text-4xl font-bold border-4 border-white/20 shadow-xl">
            {portfolioConfig.name.charAt(0)}
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-bold tracking-tight">{portfolioConfig.name}</h1>
            <p className="text-blue-400 font-medium mt-1">{portfolioConfig.role}</p>
          </div>
        </div>

        {/* Right Side: Detailed Bio */}
        <div className="flex-1 space-y-8">
          <section>
            <h2 className="text-xl font-semibold mb-3 flex items-center gap-2">
              <Cpu size={20} className="text-blue-400" />
              Biography
            </h2>
            <p className="text-white/80 leading-relaxed text-lg">
              {portfolioConfig.bio}
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <GraduationCap size={20} className="text-green-400" />
              Education
            </h2>
            {portfolioConfig.education.map((edu, i) => (
              <div key={i} className="bg-white/5 border border-white/10 p-4 rounded-xl">
                <h3 className="font-bold">{edu.degree}</h3>
                <p className="text-white/60 text-sm">{edu.institution} • {edu.year}</p>
              </div>
            ))}
          </section>

          <section>
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
              <Briefcase size={20} className="text-orange-400" />
              Core Skills
            </h2>
            <div className="flex flex-wrap gap-2">
              {portfolioConfig.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="bg-white/10 hover:bg-white/20 text-white border-none py-1.5 px-3">
                  {skill}
                </Badge>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
