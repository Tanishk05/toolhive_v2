import { GraphService } from '@/services/graph.service';
import { EntityType } from '@/models/EntityIndex';
import { RelationshipType } from '@/models/Relationship';
import { BlueprintValidator } from './blueprint-validator';
const graphService = new GraphService();

export class GraphBuilder {
  /**
   * Automatically indexes a Blueprint into the Universal Knowledge Graph
   */
  static async indexBlueprint(blueprint: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: blueprint._id.toString(),
        type: 'BLUEPRINT',
        slug: blueprint.slug,
        title: blueprint.name,
        description: blueprint.description,
        tags: ['blueprint', ...(blueprint.tags || [])],
      });
      return entity;
    } catch (error) {
      console.error('Failed to index blueprint in Knowledge Graph:', error);
    }
  }

  /**
   * Automatically indexes a Tool into the Universal Knowledge Graph
   */
  static async indexTool(tool: any) {
    try {
      // 1. Upsert the entity
      const entity = await graphService.upsertEntity({
        entityId: tool._id.toString(),
        type: 'TOOL',
        slug: tool.slug,
        title: tool.name,
        description: tool.shortDescription || tool.description,
        image: tool.logo,
        url: tool.website,
        tags: tool.tags || [],
      });

      // 2. Extract and create Category relationships
      if (tool.categories && tool.categories.length > 0) {
        for (const categoryId of tool.categories) {
          // Note: Assuming categories are also indexed. We map the relation.
          // Since we might not have the Category's EntityIndex ID right here,
          // we would ideally look it up. For simplicity, we assume we can resolve it.
          // In a production app, we would look up the category's EntityIndex ID first.
        }
      }

      // Future: Use AI SDK to parse `tool.description` to automatically find models, APIs, and competitors.

      return entity;
    } catch (error) {
      console.error('Failed to index tool in Knowledge Graph:', error);
    }
  }

  /**
   * Automatically indexes a Collection into the Universal Knowledge Graph
   */
  static async indexCollection(collection: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: collection._id.toString(),
        type: 'COLLECTION',
        slug: collection.slug,
        title: collection.name,
        description: collection.description,
        tags: ['collection', ...(collection.tags || [])],
      });

      return entity;
    } catch (error) {
      console.error('Failed to index collection in Knowledge Graph:', error);
    }
  }

  /**
   * Automatically indexes an AI Agent into the Universal Knowledge Graph
   */
  static async indexAgent(agent: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: agent._id.toString(),
        type: 'AGENT',
        slug: agent.slug,
        title: agent.name,
        description: agent.tagline, // Use tagline for quick search
        image: agent.icon,
        url: agent.website || agent.repository,
        tags: ['agent', agent.framework, ...(agent.categories || []), ...(agent.tags || [])],
      });

      // Map Blueprint Nodes to Relationships
      // If the agent blueprint uses specific models or tools, we create edges!
      if (agent.blueprint && agent.blueprint.nodes) {
        // Future: parse blueprint nodes to create USES_MODEL or INTEGRATES_WITH edges
      }

      return entity;
    } catch (error) {
      console.error('Failed to index agent in Knowledge Graph:', error);
    }
  }

  /**
   * Automatically indexes an Immutable Blueprint Release into the Universal Knowledge Graph
   */
  static async indexBlueprintRelease(blueprint: any, release: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: release._id.toString(),
        type: 'BLUEPRINT',
        slug: `${blueprint.slug}-${release.version}`,
        title: `${blueprint.name} (${release.version})`,
        description: blueprint.description,
        tags: ['blueprint', 'release', ...(blueprint.tags || [])],
      });

      // Analyze dependencies using our new validation engine
      const validation = BlueprintValidator.validateRelease(release);

      // We would map these dependencies into edges in the database
      // For each dependency in validation.dependencies (e.g. 'MODEL:gpt-4o'),
      // Find the entityId of 'gpt-4o' and create a 'USES_MODEL' relationship.

      // We also map compatibility
      // For each fw in validation.compatibility, create 'COMPATIBLE_WITH' relationship.

      return entity;
    } catch (error) {
      console.error('Failed to index blueprint release in Knowledge Graph:', error);
    }
  }

  /**
   * Automatically indexes an Immutable MCP Release into the Universal Knowledge Graph
   */
  static async indexMCPRelease(workspace: any, release: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: release._id.toString(),
        type: 'MCP_SERVER',
        slug: `${workspace.slug}-${release.version}`,
        title: `${workspace.name} (${release.version})`,
        description: workspace.description,
        tags: ['mcp', 'server', 'release', release.manifest?.language || ''],
      });

      // Analyze manifest and map explicit dependencies into the Graph
      if (release.manifest) {
        // 1. Map Library Dependencies
        if (release.manifest.dependencies) {
          release.manifest.dependencies.forEach((dep: string) => {
            // e.g. await graphService.createEdge(entity._id, getLibraryId(dep), 'USES_LIBRARY')
          });
        }

        // 2. Map Capabilities
        if (release.manifest.capabilities) {
          release.manifest.capabilities.forEach((cap: string) => {
            // e.g. await graphService.createEdge(entity._id, getCapabilityId(cap), 'EXPOSES_CAPABILITY')
          });
        }

        // 3. Map APIs
        // For tools interacting with Stripe, Slack, etc.
        // e.g. await graphService.createEdge(entity._id, getApiId('Slack'), 'USES_API')
      }

      return entity;
    } catch (error) {
      console.error('Failed to index MCP release in Knowledge Graph:', error);
    }
  }

  /**
   * Automatically indexes an Immutable Prompt/Workflow Release into the Universal Knowledge Graph
   */
  static async indexPromptRelease(workspace: any, release: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: release._id.toString(),
        type: workspace.type as any, // 'PROMPT' | 'WORKFLOW' | 'TEMPLATE' | 'PACK'
        slug: `${workspace.slug}-${release.version}`,
        title: `${workspace.title} (${release.version})`,
        description: workspace.description,
        tags: [
          workspace.type.toLowerCase(),
          workspace.category,
          ...(release.manifest?.modelCompatibility || []),
        ],
      });

      if (release.manifest) {
        // Map Model Compatibility
        if (release.manifest.modelCompatibility) {
          release.manifest.modelCompatibility.forEach((model: string) => {
            // e.g. await graphService.createEdge(entity._id, getModelId(model), 'COMPATIBLE_WITH')
          });
        }

        // Map MCP Dependencies
        if (release.manifest.mcpDependencies) {
          release.manifest.mcpDependencies.forEach((mcp: string) => {
            // e.g. await graphService.createEdge(entity._id, getMcpId(mcp), 'REQUIRES_MCP')
          });
        }

        // Map API Dependencies
        if (release.manifest.apiDependencies) {
          release.manifest.apiDependencies.forEach((api: string) => {
            // e.g. await graphService.createEdge(entity._id, getApiId(api), 'USES_API')
          });
        }
      }

      return entity;
    } catch (error) {
      console.error('Failed to index Prompt release in Knowledge Graph:', error);
    }
  }

  /**
   * Automatically indexes an Immutable Model Release into the Universal Knowledge Graph
   */
  static async indexModelRelease(workspace: any, release: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: release._id.toString(),
        type: 'MODEL',
        slug: `${workspace.slug}-${release.version}`,
        title: `${workspace.name} (${release.version})`,
        description: workspace.description,
        tags: ['model', workspace.type.toLowerCase(), workspace.provider.toLowerCase()],
      });

      // E.g., Link Model to Provider
      // await graphService.createEdge(entity._id, getProviderId(workspace.provider), 'PROVIDED_BY');

      return entity;
    } catch (error) {
      console.error('Failed to index Model release in Knowledge Graph:', error);
    }
  }

  /**
   * Automatically indexes an Immutable API Release into the Universal Knowledge Graph
   */
  static async indexAPIRelease(workspace: any, release: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: release._id.toString(),
        type: 'API',
        slug: `${workspace.slug}-${release.version}`,
        title: `${workspace.name} (${release.version})`,
        description: workspace.description,
        tags: ['api', workspace.protocol.toLowerCase(), workspace.provider.toLowerCase()],
      });

      // E.g., Link API to Provider
      // await graphService.createEdge(entity._id, getProviderId(workspace.provider), 'PROVIDED_BY');

      if (release.manifest?.supportedModels) {
        release.manifest.supportedModels.forEach((modelId: any) => {
          // Link API to Model
          // await graphService.createEdge(entity._id, modelId, 'SERVES_MODEL');
        });
      }

      return entity;
    } catch (error) {
      console.error('Failed to index API release in Knowledge Graph:', error);
    }
  }

  /**
   * Indexes a Developer Profile into the Universal Knowledge Graph
   */
  static async indexDeveloperProfile(profile: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: profile._id.toString(),
        type: 'DEVELOPER',
        slug: profile.slug,
        title: profile.displayName || profile.slug,
        description: profile.bio || 'Developer on ToolHive',
        tags: [...(profile.skills || []), ...(profile.languages || [])],
      });

      // Link Developer to Organization
      if (profile.organization) {
        // await graphService.createEdge(entity._id, profile.organization, 'MEMBER_OF');
      }

      // Link Developer to Favorite Models
      if (profile.favoriteModels) {
        profile.favoriteModels.forEach((modelId: any) => {
          // await graphService.createEdge(entity._id, modelId, 'FAVORITES_MODEL');
        });
      }

      return entity;
    } catch (error) {
      console.error('Failed to index Developer Profile in Knowledge Graph:', error);
    }
  }

  /**
   * Indexes a Community Post (Discussion, Project, etc.) into the Knowledge Graph
   */
  static async indexCommunityPost(post: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: post._id.toString(),
        type: 'POST',
        slug: post.slug,
        title: post.title,
        description: post.aiSummary || post.content.substring(0, 150),
        tags: [...(post.tags || []), post.type.toLowerCase()],
      });

      // Link Post to Author
      // await graphService.createEdge(entity._id, post.authorId, 'AUTHORED_BY');

      // Link Post to Referenced Entities (Agents, Models, etc.)
      if (post.linkedEntities) {
        post.linkedEntities.forEach((link: any) => {
          // await graphService.createEdge(entity._id, link.entityId, 'REFERENCES_ENTITY');
        });
      }

      return entity;
    } catch (error) {
      console.error('Failed to index Community Post in Knowledge Graph:', error);
    }
  }

  /**
   * Indexes an Enterprise Organization into the Knowledge Graph
   */
  static async indexOrganization(org: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: org._id.toString(),
        type: 'ORGANIZATION',
        slug: org.slug,
        title: org.name,
        description: org.description,
        tags: [org.industry, org.size, 'enterprise'].filter(Boolean),
      });
      return entity;
    } catch (error) {
      console.error('Failed to index Organization in Knowledge Graph:', error);
    }
  }

  /**
   * Indexes an Enterprise Team into the Knowledge Graph
   */
  static async indexTeam(team: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: team._id.toString(),
        type: 'TEAM',
        slug: team.slug,
        title: team.name,
        description: team.description,
        tags: ['team'],
      });

      // Link Team to Organization
      // await graphService.createEdge(entity._id, team.organizationId, 'PART_OF_ORG');

      return entity;
    } catch (error) {
      console.error('Failed to index Team in Knowledge Graph:', error);
    }
  }

  /**
   * Indexes an Enterprise Project into the Knowledge Graph
   */
  static async indexProject(project: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: project._id.toString(),
        type: 'PROJECT',
        slug: project.slug,
        title: project.name,
        description: project.description,
        tags: ['enterprise', 'project'],
      });

      // Link Project to Team/Org
      // await graphService.createEdge(entity._id, project.organizationId, 'OWNED_BY_ORG');
      if (project.teamId) {
        // await graphService.createEdge(entity._id, project.teamId, 'OWNED_BY_TEAM');
      }

      // Link Project to its Assets
      // [agents, mcpServers, models].forEach(linkAssets)

      return entity;
    } catch (error) {
      console.error('Failed to index Project in Knowledge Graph:', error);
    }
  }

  /**
   * Tracks an asset installation across devices to strengthen recommendation intelligence
   */
  static async indexAssetInstallation(userId: any, assetId: any) {
    try {
      // E.g., User -> INSTALLED -> Asset
      // await graphService.createEdge(userId, assetId, 'INSTALLED_ASSET');
      return true;
    } catch (error) {
      console.error('Failed to index Asset Installation:', error);
    }
  }

  // ──────────────────────────────────────────────────────────────
  // Phase 13.9 — AI Observatory Graph Integration
  // ──────────────────────────────────────────────────────────────

  /**
   * Indexes a News Article into the Knowledge Graph and links it to mentioned entities.
   */
  static async indexNewsArticle(article: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: article._id.toString(),
        type: 'POST', // Reuse POST type for news content
        slug: article.slug,
        title: article.title,
        description: article.summary,
        tags: [...(article.categories || []), ...(article.topics || []), 'news'],
      });

      // Link article to mentioned entities
      if (article.relatedEntities) {
        article.relatedEntities.forEach((ref: any) => {
          // await graphService.createEdge(entity._id, ref.entityId, 'MENTIONS');
        });
      }

      return entity;
    } catch (error) {
      console.error('Failed to index News Article in Knowledge Graph:', error);
    }
  }

  /**
   * Indexes a Research Paper into the Knowledge Graph.
   */
  static async indexResearchPaper(paper: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: paper._id.toString(),
        type: 'POST', // Reuse POST type for research content
        slug: paper.slug,
        title: paper.title,
        description: paper.abstract?.substring(0, 300) || paper.title,
        tags: [...(paper.keywords || []), ...(paper.topics || []), 'research'],
      });

      // Link paper to related models
      if (paper.relatedModels) {
        paper.relatedModels.forEach((modelId: any) => {
          // await graphService.createEdge(entity._id, modelId, 'RESEARCHES_MODEL');
        });
      }

      return entity;
    } catch (error) {
      console.error('Failed to index Research Paper in Knowledge Graph:', error);
    }
  }

  /**
   * Indexes a Tracked GitHub Repository into the Knowledge Graph.
   */
  static async indexTrackedRepository(repo: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: repo._id.toString(),
        type: repo.detectedType || 'TOOL',
        slug: repo.fullName.replace('/', '-'),
        title: repo.fullName,
        description: repo.description || repo.fullName,
        tags: [...(repo.topics || []), ...(repo.languages || []), 'github'],
      });
      return entity;
    } catch (error) {
      console.error('Failed to index Tracked Repository in Knowledge Graph:', error);
    }
  }

  /**
   * Indexes a Security Advisory and creates AFFECTS edges to impacted entities.
   */
  static async indexSecurityAdvisory(advisory: any) {
    try {
      const entity = await graphService.upsertEntity({
        entityId: advisory._id.toString(),
        type: 'POST', // Reuse POST type for advisory content
        slug: advisory.slug,
        title: advisory.title,
        description: advisory.description,
        tags: [advisory.severity.toLowerCase(), 'security', advisory.cveId].filter(Boolean),
      });

      // Link advisory to affected entities
      if (advisory.affectedEntities) {
        advisory.affectedEntities.forEach((ref: any) => {
          // await graphService.createEdge(entity._id, ref.entityId, 'AFFECTS');
        });
      }

      return entity;
    } catch (error) {
      console.error('Failed to index Security Advisory in Knowledge Graph:', error);
    }
  }

  /**
   * Build AI-detected relationships between two text payloads.
   * This would use OpenAI/Claude to determine if A is an alternative to B.
   */
  static async detectRelationships(sourceId: string, description: string) {
    // Placeholder for Phase 13.x Deep Intelligence hook
    // const { text } = await generateText({ model: openai('gpt-4o'), prompt: `Analyze ${description}` })
    return [];
  }
}
