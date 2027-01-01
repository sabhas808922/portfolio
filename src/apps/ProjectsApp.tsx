"use client";

import { portfolioConfig } from "@/config/portfolio";
import { ExternalLink, Code, Folder } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ProjectsApp() {
  return (
    <div className="h-full p-8 overflow-auto custom-scrollbar">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-white mb-2">My Work</h1>
          <p className="text-white/60">A collection of projects ranging from OS environments to full-stack applications.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {portfolioConfig.projects.map((project) => (
            <div 
              key={project.id}
              className="group bg-white/5 border border-white/10 rounded-2xl overflow-hidden hover:bg-white/10 transition-all duration-300 flex flex-col"
            >
              <div className="h-48 overflow-hidden relative">
                <img 
                  src={project.image} 
                  alt={project.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
              </div>

              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-3">
                  <h3 className="text-xl font-bold text-white">{project.title}</h3>
                  <div className="flex gap-3">
                    <a href={project.github} className="text-white/60 hover:text-white transition-colors">
                      <Code size={20} />
                    </a>
                    <a href={project.link} className="text-white/60 hover:text-white transition-colors">
                      <ExternalLink size={20} />
                    </a>
                  </div>
                </div>

                <p className="text-white/70 text-sm mb-6 leading-relaxed flex-1">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2 mt-auto">
                  {project.tech.map((t) => (
                    <Badge key={t} variant="outline" className="text-[10px] uppercase tracking-wider text-blue-400 border-blue-400/30">
                      {t}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
