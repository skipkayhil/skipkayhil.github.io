namespace :base16 do
  desc "Vendor Base16 Builder dependencies"
  task :vendor do
    mkdir_p "bin/base16-builder/vendor"

    cd "bin/base16-builder/vendor" do
      {
        "js-yaml@5.6.1" => "dist/browser/js-yaml.esm.min.mjs",
        "mustache@4.2.0" => "mustache.mjs"
      }.each do |package, file|
        name = package.split("@").first
        url = "https://cdn.jsdelivr.net/npm/#{package}"

        sh "curl", "-fsSL", "#{url}/#{file}", "-o", "#{name}.js"
        sh "curl", "-fsSL", "#{url}/LICENSE", "-o", "#{name}.LICENSE"
      end

      file = "js-yaml.js"
      File.write(file, File.read(file).gsub(/^\/\/# sourceMappingURL=.*\n/, ""))
    end
  end
end
