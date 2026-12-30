"""Project mora accents onto Kokoro's own phone durations, before the vocoder."""
def accent_model(path):
    import onnx
    from onnx import helper as h, TensorProto as T
    model = onnx.load(path)
    graph = model.graph
    # These internal names belong to the digest-pinned v1.0 quantized export.
    at = next(i for i,n in enumerate(graph.node) if n.name == '/encoder/Reshape')
    raw = graph.node[at].input[0]
    assert raw == '/encoder/Squeeze_output_0'
    graph.input.append(h.make_tensor_value_info('mora_hz',T.FLOAT,[1,'sequence_length']))
    def constant(name, shape, values, kind=T.FLOAT):
        graph.initializer.append(h.make_tensor(name,kind,shape,values))
    constant('twice',[1,1,2],[1.,1.])
    constant('axis1',[1],[1],T.INT64)
    constant('mix',[],[.82])
    constant('min_f0',[],[105.])
    constant('scale',[],[.0125])
    constant('lo',[],[0.])
    constant('hi',[],[1.])
    nodes=[]
    def node(op,out,*args,**attrs):
        nodes.append(h.make_node(op,list(args),[out],name='accent/'+out,**attrs))
    node('MatMul','aligned','mora_hz','/encoder/Cast_4_output_0')
    node('Unsqueeze','frames','aligned','axis1')
    node('ConvTranspose','doubled','frames','twice',strides=[2])
    node('AveragePool','smoothed','doubled',kernel_shape=[7],pads=[3,3],strides=[1])
    node('Squeeze','contour','smoothed','axis1')
    # Leave silence and unvoiced consonants alone, retain fine-grained expression.
    node('Sub','above',raw,'min_f0')
    node('Mul','prob','above','scale')
    node('Clip','voiced','prob','lo','hi')
    node('Mul','weight','voiced','mix')
    node('Sub','delta','contour',raw)
    node('Mul','shift','weight','delta')
    node('Add','accent_hz',raw,'shift')
    graph.node[at].input[0]='accent_hz'
    for n in reversed(nodes):graph.node.insert(at,n)
    return model.SerializeToString()
