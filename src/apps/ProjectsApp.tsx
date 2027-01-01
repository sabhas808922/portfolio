"use client";

import { portfolioConfig, isRealLink } from "@/config/portfolio";
import { ExternalLink, Code } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function ProjectsApp() {
  return (
    <div className="h-full p-8 overflow-auto custom-scrollbar">
      <div className="max-w-5xl mx-auto">
        <header className="mb-10">
          <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-2">My Work</h1>
          <p className="text-slate-500 dark:text-white/60">A collection of projects ranging from OS environments to full-stack applications.</p>
        </header>

        <div className="grid grid-cols-1 @2xl:grid-cols-2 gap-6">
          {portfolioConfig.projects.map((project) => (
            <div 
              key={project.id}
              className="group bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 rounded-2xl overflow-hidden hover:bg-black/10 dark:hover:bg-white/10 transition-all duration-300 flex flex-col"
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
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white">{project.title}</h3>
                  <div className="flex gap-3">
                    {isRealLink(project.github) && (
                      <a href={project.github} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} source code`} className="text-slate-500 hover:text-slate-900 dark:text-white/60 dark:hover:text-white transition-colors">
                      <Code size={20} />
                    </a>
                    )}
                    {isRealLink(project.link) && (
                      <a href={project.link} target="_blank" rel="noopener noreferrer" aria-label={`${project.title} live demo`} className="text-slate-500 hover:text-slate-900 dark:text-white/60 dark:hover:text-white transition-colors">
                      <ExternalLink size={20} />
                    </a>
                    )}
                  </div>
                </div>

                <p className="text-slate-600 dark:text-white/70 text-sm mb-6 leading-relaxed flex-1">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2 mt-auto">
                  {project.tech.map((t) => (
                    <Badge key={t} variant="outline" className="text-[10px] uppercase tracking-wider text-blue-700 border-blue-700/30 dark:text-blue-400 dark:border-blue-400/30">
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
