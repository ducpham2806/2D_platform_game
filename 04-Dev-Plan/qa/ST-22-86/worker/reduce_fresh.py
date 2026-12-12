"""Pinned ST85 reductions of fresh streams, then exact projection comparison."""
import sys,importlib.util,json,copy
sys.dont_write_bytecode=True
from pathlib import Path
import infra as f

def reduce(repo,out,tmp):
    spec=importlib.util.spec_from_file_location('frozen85',repo/'04-Dev-Plan/qa/ST-22-85/worker/run.py')
    mod=importlib.util.module_from_spec(spec);spec.loader.exec_module(mod)
    sys.path.insert(0,str(repo/'04-Dev-Plan/qa/ST-22-81/reviewer'));import raw
    g=dict(mod.__dict__);g.update({'repo':repo,'out':out,'tmp':tmp,'here':repo/'04-Dev-Plan/qa/ST-22-85/worker',
        'n':f.read(out/'native.json'),'b':f.read(out/'bpy.json'),'old':f.read(repo/'04-Dev-Plan/qa/ST-22-84/worker/results/report.json'),
        'oldBpy':f.read(repo/'04-Dev-Plan/qa/ST-22-84/worker/results/bpy.json'),
        'old82':f.read(repo/'04-Dev-Plan/qa/ST-22-82/worker/results/summary.json'),'raw':raw,
        'grid':f.read(repo/'04-Dev-Plan/qa/ST-22-85/sampling-grid.json')})
    assert g['n']==f.read(repo/'04-Dev-Plan/qa/ST-22-85/worker/results/native.json'),'All fresh native85 records must be exact'
    exec(compile((f.HERE/'reduce85_block.py').read_text(),'reduce85_block.py','exec'),g)
    report=g['report'];projection=copy.deepcopy(report)
    for r in projection['rows']:r['bpyClocks'][1]['action']='ST85_OWNED_MEMORY_ONLY'
    frozen=f.read(repo/'04-Dev-Plan/qa/ST-22-85/worker/results/report.json')
    if projection!=frozen:
        f.write(out/'reduction-difference.json',{'status':'NEEDS_WORK_EXACT_REDUCTION_MISMATCH','expectedDigest':f.digest(frozen),'actualProjectionDigest':f.digest(projection),'expected':frozen,'actual':projection})
        raise AssertionError('Fresh complete reduction differs from frozen85; no tolerance repair')
    report.update({'status':'PASS_PERSISTED_DRAFT_CANDIDATE_FIXED_FINITE_PARITY_EXACT85','baseCommit':f.BASE,'predeclarationCommit':f.PLANCOMMIT,
        'policy':'Persisted Unit-K.Shoot.ZeroTangent.DRAFT; unchanged ST84/85 source-zero-tangent saved-frame-third FREE handles.',
        'persistence':g['b']['persistence'],'cleanup':g['b']['cleanup'],'reference85ReportProjectionExact':True,
        'reference85ReportProjectionDigest':f.digest(frozen),'reproductionIsIndependentImplementation':False})
    report['limits'][0]='Fixed finite Shoot grid and combined two-channel persisted candidate only; no policy search or isolated channel contribution.'
    f.write(out/'report.json',report)
    f.write(out/'pins.json',{'predeclarationCommit':f.PLANCOMMIT,'inputs':f.read(f.HERE/'inputs.json'),
        'actualTools':{'node':g['n']['node'],'three':g['n']['three'],'blender':g['b']['blender'],'importer':g['b']['importerVersion'],
                       'orchestratorPython':sys.version.split()[0],'blenderEmbeddedPython':'3.13.5'},
        'budgets':{'subprocessSeconds':180,'orchestrationSeconds':420},
        'sharedImplementation':['Frozen phase1 bounded authoring/static source wrappers','Pinned ST85 reset/measure/savedParameters functions',
            'Pinned ST85 native.mjs/component_witnesses.py/reduction block and metric helpers','Pinned ST81 raw decoder'],
        'fullPointStreams':'External transient only; 45rows * 4states * 6832points',
        'noNetworkInstallProviderExportOrRuntimePromotion':True,'sameFrozenCandidateReproductionOnly':True,'rebuiltBlendByteIdentityClaim':False})

if __name__=='__main__':reduce(*map(Path,sys.argv[1:]))
